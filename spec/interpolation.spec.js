'use strict';

var expect = require('expect.js');
var gradients = require('../build/node');

describe('gradient color interpolation', function() {
  it('keeps the angle and stops separate from the interpolation method', function() {
    var stops = '160deg, #009ED4 0%, #FFCE00 100%';
    var original = gradients.parse('linear-gradient(' + stops + ')')[0];
    var node = gradients.parse('linear-gradient(in oklch longer hue ' + stops + ')')[0];
    expect(node.interpolation).to.eql({
      type: 'interpolation', value: 'oklch', hue: 'longer', beforeOrientation: true
    });
    expect(node.orientation).to.eql(original.orientation);
    expect(node.colorStops).to.eql(original.colorStops);
    expect(Object.keys(original)).not.to.contain('interpolation');
  });

  [
    'linear-gradient(in oklch 160deg, #009ED4 0%, #FFCE00 100%)',
    'linear-gradient(160deg in oklch, #009ED4 0%, #FFCE00 100%)',
    'linear-gradient(to top right in srgb-linear, red, blue)',
    'repeating-linear-gradient(in hsl shorter hue, red, blue)',
    'radial-gradient(in oklch, #009ED4 0%, #FFCE00 100%)',
    'radial-gradient(circle at 50% 40% in xyz-d50, red, blue)',
    'repeating-radial-gradient(in lch increasing hue circle, red, blue)',
    'conic-gradient(from 90deg at 10% 20% in hwb decreasing hue, red, blue)',
    'repeating-conic-gradient(in oklch longer hue from 1turn, red, blue)',
    'linear-gradient(in --MySpace, red, blue), linear-gradient(indigo, blue)'
  ].forEach(function(css) {
    it('round-trips ' + css, function() {
      expect(gradients.stringify(gradients.parse(css))).to.equal(css);
    });
  });

  it('accepts mixed case and whitespace', function() {
    var node = gradients.parse('linear-gradient(IN\tOKLCH\nLONGER  HUE, red, blue)')[0];
    expect(node.interpolation.value).to.equal('OKLCH');
    expect(node.interpolation.hue).to.equal('LONGER');
  });

  [
    'in srgb longer hue', 'in oklch longer', 'in oklch in hsl',
    'in oklch-invalid', 'in oklch 45deg in hsl'
  ].forEach(function(method) {
    it('rejects ' + method, function() {
      expect(function() {
        gradients.parse('linear-gradient(' + method + ', red, blue)');
      }).to.throwException();
    });
  });
});
