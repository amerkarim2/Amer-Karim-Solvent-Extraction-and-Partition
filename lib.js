(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Extraction = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function positive(v, name) {
    num(v, name);
    if (v <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return v;
  }

  function fraction(n) {
    if (!Number.isInteger(n) || n < 1) throw new Error('عدد مرات الاستخلاص لازم يكون عدد صحيح أكبر من صفر');
    return n;
  }

  // K = concentration in the organic layer / concentration in the aqueous layer
  function partitionCoefficient(cOrganic, cAqueous) {
    num(cOrganic, 'تركيز الطبقة العضوية');
    num(cAqueous, 'تركيز الطبقة المائية');
    if (cOrganic < 0 || cAqueous < 0) throw new Error('التركيزات لازم تكون موجبة أو صفر');
    if (cAqueous === 0) throw new Error('تركيز الطبقة المائية لازم يكون أكبر من صفر');
    return { K: cOrganic / cAqueous, organic: cOrganic, aqueous: cAqueous };
  }

  // one extraction: the fraction left in the water is Va / (Va + K Vo)
  function oneExtraction(volumeAqueous, volumeOrganic, K, initialMass) {
    positive(volumeAqueous, 'حجم الماء');
    positive(volumeOrganic, 'حجم المذيب العضوي');
    positive(K, 'معامل التوزيع');
    positive(initialMass, 'الكتلة الابتدائية');
    var left = volumeAqueous / (volumeAqueous + K * volumeOrganic);
    return {
      fractionLeft: left,
      massLeft: initialMass * left,
      massExtracted: initialMass * (1 - left),
      K: K,
      ratio: K * volumeOrganic / volumeAqueous
    };
  }

  // n extractions with the same total volume split into n portions
  function repeatedExtraction(volumeAqueous, volumeOrganic, K, initialMass, n) {
    fraction(n);
    var one = oneExtraction(volumeAqueous, volumeOrganic / n, K, initialMass);
    var left = Math.pow(one.fractionLeft, n);
    return {
      portions: n,
      portionVolume: volumeOrganic / n,
      fractionLeft: left,
      massLeft: initialMass * left,
      massExtracted: initialMass * (1 - left),
      singlePortionMassLeft: oneExtraction(volumeAqueous, volumeOrganic, K, initialMass).massLeft
    };
  }

  // the organic volume that leaves a wanted fraction behind in one extraction
  function volumeForTarget(volumeAqueous, K, wantedFraction) {
    positive(volumeAqueous, 'حجم الماء');
    positive(K, 'معامل التوزيع');
    num(wantedFraction, 'النسبة المطلوبة الباقية');
    if (wantedFraction <= 0 || wantedFraction >= 1) {
      throw new Error('النسبة المطلوبة الباقية لازم تكون بين صفر وواحد، مش صفر ولا واحد');
    }
    var volume = volumeAqueous * (1 / wantedFraction - 1) / K;
    return { volumeOrganic: volume, wantedFraction: wantedFraction, K: K };
  }

  return {
    partitionCoefficient: partitionCoefficient,
    oneExtraction: oneExtraction,
    repeatedExtraction: repeatedExtraction,
    volumeForTarget: volumeForTarget
  };
}));
