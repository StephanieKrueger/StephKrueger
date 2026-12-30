// Flower geometry and palettes for each project. Angles in scene presets are degrees.
const flowerDesigns = {
  'chicken-sandwich': {
    name:'Poppy', base:0, mode:'cup',
    layers:[[5,1,.36],[4,.78,.34],[3,.55,.29]],
    shape:{tipShape:.55,ruffle:.10},
    palette:{sky:'#f3d9c7',haze:'#f9e5d3',hill:'#dbab8b',grass:'#987044',light:'#dfbd7a',dark:'#773a28',petal:'#e96643',edge:'#ffad80',core:'#d5a348'}
  },
  'tree-hut': {
    name:'Hellebore', base:3, mode:'radial',
    layers:[[5,.98,.43]], shape:{tipShape:.55,ruffle:.03},
    palette:{sky:'#dbece3',haze:'#edf4e8',hill:'#a6c9b0',grass:'#567e67',light:'#a6cda4',dark:'#345d4e',petal:'#dce9d8',edge:'#f8f3e3',core:'#bd9d4c'}
  },
  'the-commonplace': {
    name:'Tulip', base:4, mode:'cup',
    layers:[[3,1,.52],[3,.87,.45]], shape:{tipShape:.5,ruffle:0},
    palette:{sky:'#ead8bd',haze:'#f6e8ce',hill:'#c4a170',grass:'#777c45',light:'#c4c379',dark:'#735028',petal:'#d6974d',edge:'#f4c981',core:'#ae7937'}
  },
  'honeycomb-bakery': {
    name:'Carnation', base:0, mode:'radial',
    layers:[[12,1,.43],[11,.84,.42],[9,.68,.4],[8,.52,.38],[6,.37,.32]],
    shape:{tipShape:.38,ruffle:.26,curl:.12},
    palette:{sky:'#f5e5bf',haze:'#fff1d1',hill:'#d9b777',grass:'#998449',light:'#e4cb7d',dark:'#96521f',petal:'#e8ad48',edge:'#ffe4a0',core:'#b37b31'},
    scene:{
      species:'carnation',head:{tilt:24},
      petals:{arrangement:'rings',rotation:15,layers:5,perLayer:8,count:40,length:.9,width:.8,widthPeak:.8,tipShape:.38,sizeInner:.56,baseRadius:.13,openInner:67,openOuter:12,curlInner:24,curlOuter:36,cup:.45,twist:.14,ruffle:.26,ruffleFreq:38,jitter:.2,veins:.65,translucency:.7,sheen:.35,blotch:.1,edgeCurl:.12,tipCurl:.1,speckle:0,texture:.7},
      plant:{leaves:4,leafLength:.48,leafWidth:.045,buds:1,hairs:.1,sepals:1.5,sCurve:.17},
      center:{radius:.07,height:.05,florets:0,ridges:5},
      stamens:{count:24,ringInner:.7,ringOuter:1.1,length:.1,spread:20,curl:10,thickness:.004,antherSize:.01},
      color:{hue:39,saturation:.7,lightness:.7}
    }
  },
  'marginbloom': {
    name:'Daisy', base:2, mode:'radial',
    layers:[[22,1,.13],[18,.84,.12]], shape:{tipShape:.45,ruffle:.02},
    palette:{sky:'#f0dce5',haze:'#faedf0',hill:'#d5a9bb',grass:'#876879',light:'#d6a9bf',dark:'#785067',petal:'#f3e6d7',edge:'#fff8ea',core:'#d2a33b'}
  },
  'magnolia-and-mint': {
    name:'Lotus', base:1, mode:'radial',
    layers:[[10,1,.4],[9,.8,.36],[8,.61,.3]], shape:{tipShape:1.6,ruffle:0},
    palette:{sky:'#dbe9d9',haze:'#eef3e1',hill:'#a6c5a5',grass:'#668b6d',light:'#acd2a4',dark:'#69536a',petal:'#e4a8be',edge:'#fce0e7',core:'#d1a553'}
  },
  'vespera-botanica': {
    name:'Spider lily', base:0, mode:'spider',
    layers:[[6,1,.09]], shape:{tipShape:1.1,ruffle:.05,curl:1.1},
    palette:{sky:'#ded2ea',haze:'#ede0f0',hill:'#b29bc2',grass:'#705d86',light:'#b99ccc',dark:'#573e74',petal:'#ad7bc3',edge:'#e5bde7',core:'#e7c185'},
    scene:{
      species:'spider-lily',head:{tilt:32},
      petals:{arrangement:'rings',rotation:12,layers:1,perLayer:6,count:6,length:1.16,width:.22,widthPeak:1.1,tipShape:1.1,sizeInner:1,baseRadius:.12,openInner:7,openOuter:7,curlInner:-100,curlOuter:-100,cup:.15,twist:.65,ruffle:.05,ruffleFreq:13,jitter:.1,veins:.5,translucency:.8,sheen:.55,blotch:0,edgeCurl:.05,tipCurl:-.1,speckle:0,texture:.4},
      plant:{leaves:3,leafLength:.55,leafWidth:.07,buds:0,hairs:0,sepals:0,sCurve:.24},
      center:{radius:.08,height:.06,florets:0,ridges:3},
      stamens:{count:12,ringInner:.6,ringOuter:1.3,length:.75,spread:65,curl:35,thickness:.004,antherSize:.025},
      color:{hue:278,saturation:.46,lightness:.66}
    }
  },
  'the-library-grill': {
    name:'Dahlia', base:0, mode:'spiral',
    layers:[[36,1,.22],[24,.73,.2],[14,.46,.17]], shape:{tipShape:1.15,ruffle:.02},
    palette:{sky:'#e8d4bd',haze:'#f3e3cb',hill:'#bd9676',grass:'#846347',light:'#caa477',dark:'#692d35',petal:'#ae4857',edge:'#ed9293',core:'#d6a053'},
    scene:{
      species:'dahlia',head:{tilt:26},
      petals:{arrangement:'spiral',rotation:0,layers:4,perLayer:12,count:48,length:.95,width:.57,widthPeak:1.15,tipShape:1.15,sizeInner:.28,baseRadius:.17,openInner:72,openOuter:4,curlInner:18,curlOuter:42,cup:1.1,twist:.1,ruffle:.02,ruffleFreq:12,jitter:.07,veins:.6,translucency:.65,sheen:.45,blotch:.1,edgeCurl:.05,tipCurl:.18,speckle:0,texture:.5},
      plant:{leaves:4,leafLength:.5,leafWidth:.14,buds:0,hairs:.1,sepals:1,sCurve:.16},
      center:{radius:.1,height:.11,florets:90,ridges:0},
      stamens:{count:0,ringInner:.6,ringOuter:1,length:.1,spread:20,curl:0,thickness:.004,antherSize:.01},
      color:{hue:350,saturation:.53,lightness:.63}
    }
  },
  'abbys-restaurant': {
    name:'Iris', base:0, mode:'iris',
    layers:[[3,1,.48],[3,.83,.30]], shape:{tipShape:.65,ruffle:.13},
    palette:{sky:'#f1dfb9',haze:'#faecd2',hill:'#c7a66d',grass:'#82804b',light:'#c5c078',dark:'#71476c',petal:'#9662a1',edge:'#dbacd0',core:'#e0b54c'},
    scene:{
      species:'iris',head:{tilt:24},
      petals:{arrangement:'rings',rotation:30,layers:2,perLayer:3,count:6,length:1,width:1.18,widthPeak:1.2,tipShape:.65,sizeInner:.88,baseRadius:.13,openInner:72,openOuter:-14,curlInner:18,curlOuter:-38,cup:.3,twist:.12,ruffle:.13,ruffleFreq:25,jitter:.12,veins:.7,translucency:.7,sheen:.4,blotch:.45,edgeCurl:.1,tipCurl:.15,speckle:.12,texture:.7},
      plant:{leaves:5,leafLength:.8,leafWidth:.08,buds:0,hairs:0,sepals:0,sCurve:.13},
      center:{radius:.1,height:.11,florets:0,ridges:4},
      stamens:{count:3,ringInner:.8,ringOuter:1.2,length:.2,spread:25,curl:12,thickness:.009,antherSize:.025},
      color:{hue:290,saturation:.38,lightness:.68}
    }
  }
};
