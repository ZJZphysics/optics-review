'use strict';

(() => {
  const blue = '#1559bd';
  const navy = '#12345f';
  const gray = '#516783';
  const red = '#c64a32';
  const teal = '#057e83';
  const grid = '#d8e7f5';
  const pale = '#edf6ff';
  const deg = Math.PI / 180;
  const control = (key, label, min, max, step, value, unit) =>
    ({ key, label, min, max, step, value, unit });
  const wavelength = (value = 550) => control('lambda', '真空波长', 420, 680, 5, value, 'nm');
  const result = (...pairs) => pairs.map(([label, value]) => 
    '<span><small>' + label + '</small> <strong>' + value + '</strong></span>').join(' ');
  const fixed = (n, digits = 2) => Number(n.toFixed(digits)).toString();
  const sinc = u => Math.abs(u) < 1e-9 ? 1 : Math.sin(u) / u;

  function line(ctx, x1, y1, x2, y2, color = blue, width = 2, dash = []) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function label(ctx, value, x, y, color = navy, align = 'left') {
    ctx.fillStyle = color;
    ctx.font = '13px "Microsoft YaHei", sans-serif';
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(String(value), x, y);
  }

  function arrow(ctx, x1, y1, x2, y2, color = blue) {
    line(ctx, x1, y1, x2, y2, color);
    const a = Math.atan2(y2 - y1, x2 - x1);
    for (const sign of [-1, 1]) {
      line(ctx, x2, y2, x2 - 7 * Math.cos(a + sign * .56), y2 - 7 * Math.sin(a + sign * .56), color);
    }
  }

  function point(ctx, x, y, color = red, r = 4) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
  }

  function plot(ctx, w, h, { lo, hi, xLabel, yLabel = '归一化光强', curves, marker, strip, ticks = 4 }) {
    const x0 = 42, x1 = w - 19, y0 = 34, y1 = h - (strip ? 76 : 54);
    const px = x => x0 + (x - lo) / (hi - lo) * (x1 - x0);
    const py = y => y1 - y * (y1 - y0);
    for (const val of [0, .25, .5, .75, 1]) {
      line(ctx, x0, py(val), x1, py(val), grid, 1);
      if (val === 0 || val === .5 || val === 1) label(ctx, val, x0 - 6, py(val), gray, 'right');
    }
    for (let i = 0; i <= ticks; i++) {
      const x = lo + (hi - lo) * i / ticks;
      line(ctx, px(x), y0, px(x), y1, grid, 1);
      label(ctx, fixed(x, 1), px(x), y1 + 14, gray, 'center');
    }
    label(ctx, yLabel, x0, 15, gray);
    label(ctx, xLabel, (x0 + x1) / 2, h - 15, gray, 'center');
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0 - 1, y0 - 2, x1 - x0 + 2, y1 - y0 + 4);
    ctx.clip();
    for (const { fn, color, dash = [] } of curves) {
      ctx.beginPath();
      for (let i = 0; i <= 900; i++) {
        const x = lo + (hi - lo) * i / 900;
        const y = Math.max(0, fn(x));
        if (i) ctx.lineTo(px(x), py(y));
        else ctx.moveTo(px(x), py(y));
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.setLineDash(dash);
      ctx.stroke();
    }
    if (marker && marker.x >= lo && marker.x <= hi) {
      line(ctx, px(marker.x), y0, px(marker.x), y1, red, 1, [4, 4]);
      point(ctx, px(marker.x), py(marker.y));
    }
    ctx.restore();
    if (strip) {
      for (let col = 0; col < x1 - x0; col++) {
        const value = strip(lo + (hi - lo) * col / (x1 - x0));
        const b = Math.round(19 + 232 * Math.max(0, Math.min(1, value)));
        ctx.fillStyle = 'rgb(' + Math.round(.63*b) + ',' + Math.round(.82*b) + ',' + b + ')';
        ctx.fillRect(x0 + col, y1 + 27, 1, 17);
      }
    }
  }

  // A grid of CSS pixels is sufficient for these qualitative teaching images.
  function field(ctx, x0, y0, w, h, intensity, tint = [0.77, .88, 1]) {
    const pitch = Math.max(2, Math.ceil(Math.max(w, h) / 220));
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, w, h);
    ctx.clip();
    for (let y = 0; y < h; y += pitch) {
      for (let x = 0; x < w; x += pitch) {
        const val = Math.min(1, Math.max(0, intensity(x + pitch / 2, y + pitch / 2)));
        const b = 16 + Math.round(237 * val);
        ctx.fillStyle = 'rgb(' + tint.map(t => Math.round(t*b)).join(',') + ')';
        ctx.fillRect(x0 + x, y0 + y, pitch, pitch);
      }
    }
    ctx.restore();
  }

  function ringLayout(w, h) {
    const height = Math.max(52, h - 70);
    const side = Math.min(w - 32, height);
    return { x: (w-side)/2, y: 30+(height-side)/2, side };
  }

  function lensGlyph(ctx, x, center, height, color = navy) {
    arrow(ctx, x, center, x, center - height / 2, color);
    arrow(ctx, x, center, x, center + height / 2, color);
  }

  function clipped(ctx, x, y, w, h, callback) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    callback();
    ctx.restore();
  }

  const labs = {
    young: {
      title: '杨氏双缝｜明暗条纹从哪来', topic: 1,
      intro: '同一波面照亮双缝。把两缝当作等偏振、完全相干的点源，观察屏上的相位差转化为明暗分布。拖动缝距，看看中央亮纹和条纹间距各自怎么变。',
      controls: [wavelength(), control('d', '双缝间距', .10, .80, .01, .30, 'mm'),
        control('L', '屏距', .5, 2, .05, 1, 'm'), control('ratio', '两束光强比 I₂/I₁', .04, 1, .01, 1, '')],
      draw(ctx, w, h, p) {
        const spacing = p.lambda * .001 * p.L / p.d;
        const vis = 2*Math.sqrt(p.ratio)/(1+p.ratio);
        const fn = x => (1 + vis*Math.cos(2*Math.PI*x/spacing))/(1+vis);
        plot(ctx,w,h,{lo:-5,hi:5,xLabel:'屏上位置 x / mm',curves:[{fn,color:blue}],strip:fn});
        return result(['相邻亮纹间距', fixed(spacing,3) + ' mm'], ['可见度 V', fixed(vis,3)]);
      },
      takeaway: '两缝同时打开时，亮暗取决于电场先叠加再平方。强度不等会抬高暗纹，但在此模型中不会移动亮纹。'
    },
    slit: {
      title: '单缝衍射｜缝越窄，图样越宽', topic: 2,
      intro: '平行单色光垂直照亮单缝。透镜把不同出射方向映射到焦面位置。改变缝宽，观察两侧第一级暗纹的位置。',
      controls: [wavelength(), control('a', '缝宽', .04, .30, .005, .10, 'mm'),
        control('f','接收透镜焦距', .2, .8, .01, .50, 'm')],
      draw(ctx,w,h,p) {
        const sin = x => x/Math.hypot(x,p.f*1000);
        const fn = x => sinc(Math.PI*p.a*sin(x)/(p.lambda*1e-6))**2;
        const dark = p.f*1000*Math.tan(Math.asin(p.lambda*1e-6/p.a));
        plot(ctx,w,h,{lo:-8,hi:8,xLabel:'焦面位置 x / mm',curves:[{fn,color:blue}],
          marker:{x:dark,y:0},strip:fn});
        return result(['第一暗纹距轴',fixed(dark,2)+' mm'],['中央明纹全宽',fixed(2*dark,2)+' mm']);
      },
      takeaway: '第一暗纹满足 a sinθ = λ。缝越窄，需要转向越大的角度才能使缝内两半的振幅抵消。'
    },
    grating: {
      title:'衍射光栅｜尖峰、包络与缺级', topic:2,
      intro:'每条缝先产生一个宽衍射包络，多条缝再共同产生窄峰。图中虚线为单缝包络。把透光占空比设为 0.50，找出哪些明纹级次消失。',
      controls:[wavelength(),control('density','刻线密度',150,850,10,400,'线/mm'),
        control('fill','透光占空比 a/d',.2,.8,.01,.50,''),control('N','受照缝数 N',2,18,1,7,'')],
      draw(ctx,w,h,p) {
        const k = p.lambda*1e-6*p.density;
        const envelope = x => sinc(Math.PI*p.fill*x/k)**2;
        const fn = x => {
          const v=Math.PI*x/k;
          return envelope(x)*(Math.abs(Math.sin(v))<1e-8?1:(Math.sin(p.N*v)/(p.N*Math.sin(v)))**2);
        };
        plot(ctx,w,h,{lo:-1,hi:1,xLabel:'出射方向 sin θ',curves:[
          {fn:envelope,color:gray,dash:[5,4]},{fn,color:blue}],strip:fn});
        const missing = [];
        for(let m=1;m*k<1;m++) if (Math.abs(m*p.fill-Math.round(m*p.fill))<1e-7) missing.push(m);
        return result(['一级衍射角',fixed(Math.asin(k)/deg,2)+'°'],
          ['非零缺级',missing.length?'±'+missing.join('、±'):'当前范围无严格缺级']);
      },
      takeaway:'缝间相长条件是 d sinθ = mλ。某个方向同时满足单缝暗纹条件时，单缝包络在那里为零，主峰随之消失。'
    },

    wedge: {
      title:'空气劈尖｜厚度怎样变成直条纹',topic:1,
      intro:'两个玻璃面夹出空气劈尖。单色光垂直照射，比较两束反射光。拖动劈尖顶角和整体间隙，区分条纹间距变化和整列条纹平移。',
      controls:[wavelength(),control('alpha','劈尖顶角',.10,1.3,.01,.50,'mrad'),
        control('t0','小端空气隙',0,650,10,0,'nm')],
      draw(ctx,w,h,p) {
        const thickness=x=>p.t0+1000*p.alpha*x;
        const fn=x=>Math.sin(2*Math.PI*thickness(x)/p.lambda)**2;
        plot(ctx,w,h,{lo:0,hi:4,xLabel:'从劈尖小端量的距离 x / mm',
          yLabel:'反射相对光强',curves:[{fn,color:blue}],strip:fn});
        const spacing=p.lambda/(2000*p.alpha);
        return result(['相邻暗纹间距',fixed(spacing,3)+' mm'],['小端反射相对光强',fixed(fn(0),3)]);
      },
      takeaway:'一次反射相位翻转使理想接触处呈暗纹。膜厚 t = t₀ + αx，固定级次对应固定厚度。增大 α 会压紧条纹，单独增大 t₀ 会让条纹向小端移动。'
    },


    newton: {
      title:'牛顿环｜跟着一个圆环移动', topic:1,
      intro:'平凸透镜下形成圆对称的空气膜。用近轴反射模型作图，红点为固定观察位置。改变中心间隙，比较同一级圆环运动和固定位置的亮暗变化。',
      controls:[wavelength(),control('R','透镜曲率半径',.4,2,.05,1,'m'),
        control('t','中心空气隙',0,800,10,0,'nm')],
      draw(ctx,w,h,p) {
        const {x,y,side}=ringLayout(w,h);
        const extent=2.6;
        const order = r => (2*p.t+r*r*1000/p.R)/p.lambda;
        field(ctx,x,y,side,side,(a,b)=>{
          const r=Math.hypot(a-side/2,b-side/2)*2*extent/side;
          return Math.sin(Math.PI*order(r))**2;
        });
        label(ctx,'反射光 · 观察面',w/2,15,gray,'center');
        label(ctx,'视场宽 5.2 mm',w/2,h-22,gray,'center');
        point(ctx,x+side/2+side/(2*extent),y+side/2,'#ff7356');
        const squared = p.R*(4*p.lambda-2*p.t)/1000;
        return result(['中心相对光强',fixed(Math.sin(Math.PI*order(0))**2,3)],
          ['第 4 级暗环半径',squared>=0?fixed(Math.sqrt(squared),3)+' mm':'已移过中心'],
          ['红点处 2t/λ',fixed(order(1),2)]);
      },
      takeaway:'膜厚随半径平方增长。增大中心间隙时，固定级次需要到更内侧去找等厚位置。两束反射光相差一次 π，相接点因而是暗点。'
    },
    michelson: {
      title:'迈克耳孙干涉仪｜镜移为什么乘二', topic:1,
      intro:'两个互相垂直的臂经分束后重新合成。图中为补偿玻璃厚度、两等效镜平行时的等倾环。镜面移动时，在轴心数同类条纹扫过。',
      controls:[wavelength(),control('move','反射镜轴向位移',0,5,.02,1.20,'μm'),
        control('base','初始两臂长度差',30,180,1,90,'μm')],
      draw(ctx,w,h,p) {
        const {x,y,side}=ringLayout(w,h);
        const thetaMax=.18;
        const phase = theta => 2*Math.PI*(p.base+p.move)*1000/p.lambda*Math.cos(theta);
        field(ctx,x,y,side,side,(a,b)=>Math.cos(phase(Math.hypot(a-side/2,b-side/2)*2*thetaMax/side))**2);
        point(ctx,x+side/2,y+side/2,'#ff7356',3);
        label(ctx,'等倾环 · 红点为光轴',w/2,15,gray,'center');
        label(ctx,'中心至边缘视角 0.18 rad',w/2,h-22,gray,'center');
        return result(['轴上光程差变化',fixed(2*p.move,2)+' μm'],
          ['累计扫过的周期数',fixed(2*p.move*1000/p.lambda,3)]);
      },
      takeaway:'往返光在同一个臂经历两次同样的距离变化。因此镜面移动 λ/2，轴上相位走完一个周期。反射引入的固定相位可能交换绝对亮暗。'
    },

    snell: {
      title:'折射与全反射｜折射线会走到哪里', topic:3,
      intro:'光从介质 1 射到平面界面。试着设定较大的 n₁ 和较小的 n₂，再提高入射角。观察折射线先趋近界面，然后消失。',
      controls:[control('n1','入射侧折射率 n₁',1,2.2,.01,1.50,''),
        control('n2','透射侧折射率 n₂',1,2.2,.01,1.00,''),
        control('i','入射角（从法线量）',0,89,1,36,'°')],
      draw(ctx,w,h,p) {
        const cx=w/2, cy=h/2, i=p.i*deg;
        const nRatio=p.n1/p.n2, sr=nRatio*Math.sin(i);
        const transmitted=sr<=1+1e-12;
        const r=transmitted?Math.asin(Math.min(1,sr)):null;
        const ray=Math.min(w*.39,h*.39);
        ctx.fillStyle='#eef6ff';ctx.fillRect(0,0,w,cy);
        ctx.fillStyle='#e0f2fa';ctx.fillRect(0,cy,w,cy);
        line(ctx,0,cy,w,cy,navy,1.3);
        line(ctx,cx,29,cx,h-29,gray,1.1,[4,5]);
        arrow(ctx,cx-ray*Math.sin(i),cy-ray*Math.cos(i),cx,cy,blue);
        arrow(ctx,cx,cy,cx+ray*Math.sin(i),cy-ray*Math.cos(i),teal);
        if(transmitted) arrow(ctx,cx,cy,cx+ray*Math.sin(r),cy+ray*Math.cos(r),red);
        function arc(start,end,radius,color) {
          if(Math.abs(start-end)<.03) return;
          ctx.beginPath();
          ctx.arc(cx,cy,radius,start,end);
          ctx.strokeStyle=color;ctx.lineWidth=1.4;ctx.stroke();
        }
        arc(-Math.PI/2-i,-Math.PI/2,32,blue);
        if(transmitted) arc(Math.PI/2-r,Math.PI/2,37,red);
        label(ctx,'介质 1   n₁ = '+fixed(p.n1),12,16);
        label(ctx,'介质 2   n₂ = '+fixed(p.n2),12,h-16);
        label(ctx,'蓝：入射   青：反射',w-12,16,gray,'right');
        label(ctx,transmitted?'红：折射':'没有传播的透射光线',w-12,h-16,transmitted?red:gray,'right');
        return result(['折射角',transmitted?fixed(r/deg,2)+'°':'全反射'],
          ['临界角',nRatio>1?fixed(Math.asin(1/nRatio)/deg,2)+'°':'此传播方向无临界角']);
      },
      takeaway:'折射遵循 n₁ sin i = n₂ sin r。只有从高折射率介质射向低折射率介质，入射角才可能超过临界角。此时高中常画的传播折射光线消失，界面另一侧仍可有倏逝场。示意光线线宽不代表光强。'
    },


    lens: {
      title:'薄透镜｜从实际光线认出虚像',topic:3,
      intro:'用会聚薄透镜观察同一个箭头。滑动物距穿过焦点，比较真实光线的会聚位置和反向延长线的交点。',
      controls:[control('f','焦距 f',4,10,.25,6,'cm'),control('u','物距 u',2,28,.25,15,'cm')],
      draw(ctx,w,h,p) {
        const f=p.f,u=p.u,v=Math.abs(u-f)<1e-8?Infinity:f*u/(u-f),m=-v/u;
        const limit=Math.abs(v)>80?38:Math.max(20,1.17*Math.abs(v),1.17*u,1.4*f);
        const scaleX=(w-34)/(2*limit), mid=w/2, cy=h/2;
        const X=x=>mid+x*scaleX, Y=y=>cy-y;
        const H=Math.min(42,h*.15,Math.abs(m)>1?Math.max(12,h*.30/Math.abs(m)):42);
        line(ctx,14,cy,w-14,cy,gray,1,[5,4]);
        lensGlyph(ctx,mid,cy,h*.60);
        label(ctx,'透镜',mid,18,navy,'center');
        for (const mark of [-f,f]) { point(ctx,X(mark),cy,gray,3); label(ctx,mark<0?'F':'F′',X(mark),cy+16,gray,'center'); }
        clipped(ctx,10,34,w-20,h-66,()=>{
          line(ctx,X(-u),Y(H),mid,Y(H),blue);
          line(ctx,X(-u),Y(H),mid,cy,teal);
          line(ctx,mid,Y(H),X(limit),Y(H-limit*H/f),blue);
          line(ctx,mid,cy,X(limit),Y(-limit*H/u),teal);
          if (v<0) {
            line(ctx,mid,Y(H),X(-limit),Y(H+limit*H/f),blue,1.4,[5,5]);
            line(ctx,mid,cy,X(-limit),Y(limit*H/u),teal,1.4,[5,5]);
          }
          arrow(ctx,X(-u),cy,X(-u),Y(H),red);
          if (Number.isFinite(v)&&Math.abs(v)<limit) arrow(ctx,X(v),cy,X(v),Y(H*m),'#7b43a2');
        });
        label(ctx,'红：物     紫：像     虚线：反向延长线',w/2,h-16,gray,'center');
        return result(['像距 v',Number.isFinite(v)?fixed(v,2)+' cm':'无穷远（出射平行）'],
          ['像的性质',v<0?'正立虚像':Number.isFinite(v)?'倒立实像':'焦点处物体'],
          ['横向放大率',Number.isFinite(m)?fixed(m,2):'—']);
      },
      takeaway:'中心光线在理想薄透镜中方向不变。平行于主轴的入射光经会聚透镜后指向像方焦点，两条出射线或其延长线的交点给出像。'
    },
    telescope: {
      title:'开普勒望远镜｜角放大，而非把像拉近', topic:4,
      intro:'遥远物点送来的近似平行光经物镜在焦平面成实像。把目镜放在该平面之后一个目镜焦距处，出射再平行，适合放松眼睛观察。',
      controls:[control('fo','物镜焦距',12,35,.5,24,'cm'),control('fe','目镜焦距',2,9,.25,5,'cm'),
        control('alpha','入射倾角',.5,3,.1,2,'°')],
      draw(ctx,w,h,p) {
        const a=p.alpha*deg, L=p.fo+p.fe, s=(w-42)/(L+18);
        const x=Z=>22+(Z+8)*s, y=Y=>h*.49-Y*s*2.7;
        line(ctx,x(-8),y(0),x(L+10),y(0),gray,1,[5,4]);
        lensGlyph(ctx,x(0),y(0),h*.48);
        lensGlyph(ctx,x(L),y(0),h*.34);
        line(ctx,x(p.fo),h*.18,x(p.fo),h*.78,gray,1,[3,4]);
        label(ctx,'物镜',x(0),22,navy,'center');
        label(ctx,'目镜',x(L),22,navy,'center');
        label(ctx,'共焦平面',x(p.fo),h-21,gray,'center');
        clipped(ctx,10,40,w-18,h-76,()=>{
          for (const Y of [-2.6,0,2.6]) {
            const slope=Math.tan(a);
            const before=slope-Y/p.fo;
            const height=Y+before*L;
            const after=before-height/p.fe;
            line(ctx,x(-8),y(Y-8*slope),x(0),y(Y),teal);
            line(ctx,x(0),y(Y),x(L),y(height),blue);
            line(ctx,x(L),y(height),x(L+10),y(height+10*after),red);
          }
        });
        return result(['角放大率',fixed(-p.fo/p.fe,2)+'×'],['两镜间距',fixed(L,2)+' cm']);
      },
      takeaway:'物镜把方向变成焦面高度，目镜再把高度变成更大的角度。负号表示像倒立。角放大率和物镜口径给出的分辨率是不同指标。'
    },
    microscope: {
      title:'复式显微镜｜物镜和目镜各做什么',topic:4,
      intro:'物镜先形成一个放大的倒立实像，目镜放大观察这个中间像。将目镜放在中间像后一个焦距处，令出射平行。',
      controls:[control('fo','物镜焦距',1,2.5,.1,1.5,'cm'),control('fe','目镜焦距',2,6,.25,4,'cm'),
        control('b','物镜到中间像',9,20,.25,15,'cm')],
      draw(ctx,w,h,p) {
        const v=p.b, u=p.fo*v/(v-p.fo), L=v+p.fe;
        const xLeft=-u-2, xRight=L+4, x=z=>18+(z-xLeft)/(xRight-xLeft)*(w-36);
        const cy=h*.41, y=Y=>cy-Y;
        const magnification=-v/u, H=Math.min(16,h*.18/Math.abs(magnification));
        const Himage=H*magnification;
        line(ctx,x(xLeft),cy,x(xRight),cy,gray,1,[5,4]);
        lensGlyph(ctx,x(0),cy,h*.47); lensGlyph(ctx,x(L),cy,h*.54);
        arrow(ctx,x(-u),cy,x(-u),y(H),red); arrow(ctx,x(v),cy,x(v),y(Himage),'#7b43a2');
        label(ctx,'物镜',x(0),23,navy,'center'); label(ctx,'目镜',x(L),23,navy,'center');
        label(ctx,'红：标本   紫：中间实像',w/2,h-19,gray,'center');
        clipped(ctx,10,34,w-20,h-69,()=>{
          for (const h0 of [0,H]) {
            const slope=(Himage-h0)/v;
            const atEye=h0+slope*L;
            const after=slope-atEye/p.fe;
            line(ctx,x(-u),y(H),x(0),y(h0),teal);
            line(ctx,x(0),y(h0),x(L),y(atEye),blue);
            line(ctx,x(L),y(atEye),x(xRight),y(atEye+(xRight-L)*after),red);
          }
        });
        return result(['物镜横向放大率',fixed(magnification,2)+'×'],
          ['目镜角放大率（25 cm）',fixed(25/p.fe,2)+'×'],
          ['总放大率大小',fixed(Math.abs(magnification)*25/p.fe,1)+'×']);
      },
      takeaway:'显微镜先放大中间实像的尺寸，再把中间像转换为较大的观察角。实际能看清的最小细节还受到衍射限制。'
    },
    malus: {
      title:'马吕斯定律｜投影之后再平方',topic:5,
      intro:'线偏振光进入理想检偏器，只有沿透光轴的电场分量通过。在图中移动红点，比较振幅投影和强度比例。',
      controls:[control('angle','偏振方向与透光轴夹角',0,180,1,45,'°')],
      draw(ctx,w,h,p) {
        const fn=x=>Math.cos(x*deg)**2, val=fn(p.angle);
        plot(ctx,w,h,{lo:0,hi:180,xLabel:'透光轴夹角 θ / °',
          yLabel:'透射强度 I/I₀',curves:[{fn,color:blue}],marker:{x:p.angle,y:val}});
        return result(['有符号振幅投影 E/E₀',fixed(Math.cos(p.angle*deg),3)],
          ['强度 I/I₀',fixed(val*100,1)+'%']);
      },
      takeaway:'透过检偏器的电场是原电场在透光轴的投影。夹角 90° 时没有投影。转到 180° 时投影换号，但强度恢复最大。'
    },
    waveplate: {
      title:'波片｜两分量的相位差如何改变偏振',topic:5,
      intro:'入射为线偏振光。横轴为快轴电场分量，纵轴为慢轴分量。让两轴投影等大并引入四分之一波的相对相位延迟，观察轨迹。',
      controls:[control('a','入射偏振与快轴夹角',0,90,1,45,'°'),
        control('delta','慢轴相位延迟',0,360,1,90,'°'),
        control('phase','观察时刻的相位',0,360,1,35,'°')],
      draw(ctx,w,h,p) {
        const C=Math.cos(p.a*deg), S=Math.sin(p.a*deg), delay=p.delta*deg;
        const s=Math.min(w*.36,h*.35), cx=w/2,cy=h*.49;
        const X=t=>cx+s*C*Math.cos(t),Y=t=>cy-s*S*Math.cos(t-delay);
        line(ctx,cx-s-9,cy,cx+s+9,cy,gray,1,[4,4]);
        line(ctx,cx,cy-s-9,cx,cy+s+9,gray,1,[4,4]);
        label(ctx,'快轴 Eₓ',Math.min(w-20,cx+s+8),cy+17,gray,'right');
        label(ctx,'慢轴 Eᵧ',cx+9,Math.max(10,cy-s-8),gray);
        ctx.beginPath();ctx.moveTo(X(0),Y(0));
        for(let t=.02;t<2*Math.PI;t+=.02) ctx.lineTo(X(t),Y(t));
        ctx.closePath();ctx.strokeStyle=blue;ctx.lineWidth=2.5;ctx.stroke();
        arrow(ctx,cx,cy,X(p.phase*deg),Y(p.phase*deg),red);
        point(ctx,X(p.phase*deg),Y(p.phase*deg));
        const sine=Math.sin(2*p.a*deg)*Math.sin(delay);
        const shape = Math.abs(sine)<1e-8?'线偏振':Math.abs(sine)>1-1e-8?'圆偏振':'椭圆偏振';
        return result(['出射偏振',shape],['两轴振幅',fixed(C,2)+' : '+fixed(S,2)]);
      },
      takeaway:'把椭圆看作电矢量端点随时间描出的轨迹。正交分量等振幅且相差 π/2（或 3π/2）时才成为圆。'
    },
    brewster: {
      title:'布儒斯特角｜哪一支反射光消失',topic:5,
      intro:'光从空气射向透明非磁介质。蓝线为 p 分量（电场平行入射面），青线为 s 分量。移动入射角找 p 反射率的谷底。',
      controls:[control('n','介质折射率',1.10,2.10,.01,1.50,''),
        control('angle','入射角（从法线量）',0,85,.1,56.3,'°')],
      draw(ctx,w,h,p) {
        const reflect=(x,kind)=>{
          const a=x*deg,c=Math.cos(a),t=Math.sqrt(1-(Math.sin(a)/p.n)**2);
          return (kind==='p'?(p.n*c-t)/(p.n*c+t):(c-p.n*t)/(c+p.n*t))**2;
        };
        const rb=Math.atan(p.n)/deg, P=reflect(p.angle,'p'), S=reflect(p.angle,'s');
        plot(ctx,w,h,{lo:0,hi:90,xLabel:'入射角 i / °',yLabel:'反射率 R',
          curves:[{fn:x=>reflect(x,'s'),color:teal,dash:[5,3]},
            {fn:x=>reflect(x,'p'),color:blue}],marker:{x:p.angle,y:P}});
        return result(['布儒斯特角',fixed(rb,2)+'°'],['当前 p 反射率',fixed(P*100,3)+'%'],
          ['当前 s 反射率',fixed(S*100,3)+'%']);
      },
      takeaway:'在布儒斯特角，反射与折射方向互相垂直。此时 p 分量的反射振幅为零，s 分量一般仍能反射。'
    },
    rayleigh: {
      title:'瑞利判据｜两个艾里斑何时能分开',topic:4,
      intro:'圆形孔径给点源成像时会形成艾里斑。在这里，两点源等强且非相干，因此可以相加强度。观察两峰之间的凹谷怎样随点源角距离变化。',
      controls:[wavelength(),control('D','物镜口径',25,100,1,50,'mm'),
        control('gap','两点源角距离',2,40,.2,13.4,'μrad')],
      draw(ctx,w,h,p) {
        const criterion=1.22*p.lambda/p.D;
        const intensity = x => (airy(Math.abs(x-p.gap/2)*3.8317/criterion)+
          airy(Math.abs(x+p.gap/2)*3.8317/criterion))/2;
        const extent=Math.max(26,p.gap/2+criterion*1.6);
        plot(ctx,w,h,{lo:-extent,hi:extent,xLabel:'相对光轴的角位置 / μrad',
          yLabel:'相对两源强度之和',curves:[{fn:intensity,color:blue}],strip:intensity});
        return result(['瑞利角距离',fixed(criterion,2)+' μrad'],
          ['当前角距离 / 瑞利距离',fixed(p.gap/criterion,2)]);
      },
      takeaway:'刚达到瑞利判据时，一斑的中央峰落在另一斑的第一暗环。增大口径或减小波长有利于分辨近邻点源。'
    }
  };

  // J1(z) = integral cos(t-z sin(t)) dt / pi.
  // Interpolation makes each later slider update inexpensive.
  const step=.04;
  const airyTable=Array.from({length:1501},(_,i)=>{
    const z=i*step;
    if (i===0) return 1;
    let integral=0;
    const slices=112;
    for(let j=0;j<slices;j++){
      const t=Math.PI*(j+.5)/slices;
      integral+=Math.cos(t-z*Math.sin(t));
    }
    return (2*integral/(slices*z))**2;
  });

  function airy(x) {
    const j=x/step, lo=Math.floor(j);
    if(lo>=airyTable.length-1) return 0;
    const f=j-lo;
    return airyTable[lo]*(1-f)+airyTable[lo+1]*f;
  }

  for (const lab of Object.values(labs)) {
    const draw = lab.draw;
    lab.draw = (ctx, w, h, p) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#f7fbff';
      ctx.fillRect(0, 0, w, h);
      return draw(ctx, w, h, p);
    };
  }

  window.OpticsLabs = labs;
})();

