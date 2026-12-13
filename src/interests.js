const themes={sport:['运动','Sports'], space:['太空','Space'], nature:['自然','Nature'], art:['美术','Art']};

function interestPrompt(theme, code, values) {
  if (!Object.prototype.hasOwnProperty.call(themes, theme) || !Array.isArray(values)) return '';
  const data = {
    sport: {
      c0: ['操场上有', '个', '标志桶', '橙色', 'on the field', 'cone', 'orange'],
      c1: ['运动展示板', '展示板', '格', '足球照片', '篮球照片', 'A sports board', 'board', 'section', 'Soccer photos', 'basketball photos'],
      c2: ['运动场的终点彩带', 'The finish-line tape'],
      c3: ['奖牌丝带', '条', 'A medal ribbon'],
      c4: ['记分卡', 'score card'],
      c5: ['热身区', 'warm-up zone']
    },
    space: {
      c0: ['桌上有', '张', '星星贴纸', '金色', 'on the desk', 'star sticker', 'gold'],
      c1: ['太空海报', '海报', '格', '火箭图', '卫星图', 'A space poster', 'poster', 'square', 'Rocket pictures', 'satellite pictures'],
      c2: ['教室里的太空横幅', 'A space banner in the classroom'],
      c3: ['火箭纸模型', '个', 'A paper rocket model'],
      c4: ['星图卡', 'star-chart card'],
      c5: ['太空展区', 'space exhibit']
    },
    nature: {
      c0: ['花园里有', '朵', '郁金香', '红色', 'in the garden', 'tulip', 'red'],
      c1: ['花圃', '花圃', '块', '向日葵', '雏菊', 'A garden bed', 'garden bed', 'plot', 'Sunflowers', 'daisies'],
      c2: ['花园里的藤蔓', 'A vine in the garden'],
      c3: ['树叶', '片', 'A leaf'],
      c4: ['标本卡', 'specimen card'],
      c5: ['花坛', 'flowerbed']
    },
    art: {
      c0: ['笔筒里有', '支', '水彩笔', '蓝色', 'in the cup', 'marker', 'blue'],
      c1: ['画展墙板', '墙板', '格', '水彩画', '素描画', 'An art board', 'board', 'panel', 'Watercolors', 'sketches'],
      c2: ['美术课的彩绘长卷', 'A painted paper scroll'],
      c3: ['彩色纸条', '条', 'A colored paper strip'],
      c4: ['速写纸', 'sketch sheet'],
      c5: ['彩绘墙', 'mural wall']
    }
  };
  const d = data[theme];
  const [a, b, c] = values;
  const p = (n, s) => `${n} ${+n === 1 ? s : s + 's'}`;
  const be = n => (+n === 1 ? 'is' : 'are');
  const k = typeof code === 'number' ? code : (typeof code === 'string' && /^[0-5]$/.test(code) ? +code : -1);
  if (k === 0) {
    const [zLoc, zU, zObj, zClr, eLoc, eObj, eClr] = d.c0;
    return t(
      `${zLoc} ${a} ${zU}${zObj}，其中 ${b} ${zU}是${zClr}的。${zClr}${zObj}占全部的几分之几？`,
      `There ${be(a)} ${p(a, eObj)} ${eLoc}, and ${b} ${be(b)} ${eClr}. What fraction of the ${eObj}s are ${eClr}?`
    );
  }
  if (k === 1) {
    const [zFull, zShort, zU, zG1, zG2, eFull, eShort, eU, eG1, eG2] = d.c1;
    return t(
      `${zFull}平均分成 ${a} ${zU}，${zG1}占 ${b} ${zU}，${zG2}占 ${c} ${zU}。${zG1}和${zG2}一共占${zShort}的几分之几？`,
      `${eFull} is divided into ${p(a, 'equal ' + eU)}. ${eG1} fill ${p(b, eU)} and ${eG2} fill ${p(c, eU)}. What fraction of the ${eShort} do they fill altogether?`
    );
  }
  if (k === 2) {
    const [zObj, eObj] = d.c2;
    return t(
      `${zObj}长 ${a} 米 ${b} 厘米，合多少厘米？`,
      `${eObj} is ${p(a, 'meter')} and ${p(b, 'centimeter')} long. How many centimeters is that?`
    );
  }
  if (k === 3) {
    const [zObj, zU, eObj] = d.c3;
    return t(
      `把${zObj}放在直尺上，左端对齐 ${a} 厘米，右端对齐 ${b} 厘米。这${zU}${zObj}长多少厘米？`,
      `${eObj} lies along a ruler from ${a} cm to ${b} cm. How long is it in cm?`
    );
  }
  if (k === 4) {
    const [zObj, eObj] = d.c4;
    return t(
      `长方形${zObj}长 ${a} 厘米、宽 ${b} 厘米，它的面积是多少 cm²？`,
      `A rectangular ${eObj} measures ${a} cm by ${b} cm. What is its area in cm²?`
    );
  }
  if (k === 5) {
    const [zObj, eObj] = d.c5;
    return t(
      `长方形${zObj}的面积是 ${a} 平方米，其中一条边长 ${b} 米，另一条边长多少米？`,
      `A rectangular ${eObj} has an area of ${p(a, 'square meter')}. One side is ${p(b, 'meter')} long. How many meters long is the other side?`
    );
  }
  return '';
}
