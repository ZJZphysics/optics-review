'use strict';

(() => {
  const ink = '#193a63';
  const muted = '#526f8d';
  const blue = '#1758c7';
  const amber = '#a75222';
  const teal = '#087f82';
  const grid = '#d9e6f5';
  const radians = Math.PI / 180;
  const control = (key, label, min, max, step, value, unit) => ({ key, label, min, max, step, value, unit });
  const fixed = (value, digits = 2) => Number(value.toFixed(digits)).toString();
  const result = (...pairs) => pairs.map(([name, value]) =>
    '<span><small>' + name + '</small> <strong>' + value + '</strong></span>'
  ).join(' ');

  function path(ctx, points, color, width = 2, dash = []) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    for (const [index, [x, y]] of points.entries()) {
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function text(ctx, value, x, y, { color = muted, align = 'left' } = {}) {
    ctx.save();
    ctx.font = '13px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(value, x, y);
    ctx.restore();
  }

  function dot(ctx, x, y, color = amber) {
    ctx.beginPath();
    ctx.arc(x, y, 3.7, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function plot(ctx, w, h, { xLabel, yLabel, xmin, xmax, ymax, curves, marker, ticks = 4 }) {
    const left = 49, right = w - 21, top = 35, bottom = h - 53;
    const X = x => left + (right - left) * (x - xmin) / (xmax - xmin);
    const Y = y => bottom - (bottom - top) * y / ymax;
    text(ctx, yLabel, left, 16);
    text(ctx, xLabel, (left + right) / 2, h - 14, { align: 'center' });
    for (let i = 0; i <= ticks; ++i) {
      const x = xmin + (xmax - xmin) * i / ticks;
      const y = ymax * i / ticks;
      path(ctx, [[X(x),top],[X(x),bottom]], grid, 1);
      path(ctx, [[left,Y(y)],[right,Y(y)]], grid, 1);
      text(ctx, fixed(x, 1), X(x), bottom + 14, { align: 'center' });
      text(ctx, fixed(y, 2), left - 7, Y(y), { align: 'right' });
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(left - 1, top - 2, right - left + 2, bottom - top + 4);
    ctx.clip();
    for (const {fn, color = blue, dash = []} of curves) {
      const points = [];
      for (let i = 0; i <= 800; i++) {
        const x = xmin + (xmax - xmin) * i / 800;
        points.push([X(x), Y(fn(x))]);
      }
      path(ctx, points, color, 2.2, dash);
    }
    if (marker) {
      path(ctx, [[X(marker.x),top],[X(marker.x),bottom]], amber, 1, [4, 3]);
      dot(ctx, X(marker.x), Y(marker.y));
    }
    ctx.restore();
  }

  const extras = {
    fabry: {
      topic: 1, title: '法布里–珀罗｜反射率决定共振峰宽度',
      intro: '腔内的光每多往返一次就多带上一份相位。拖动反射率，比较透射峰的高度、宽度和峰间距。橙点是当前相位的透射率。',
      controls: [control('reflectance','两镜反射率 R',.1,.97,.01,.65,''), control('phase','往返相位 / 2π',-1.5,1.5,.01,.29,'')],
      draw(ctx,w,h,p) {
        const R = p.reflectance;
        const F = 4 * R / (1 - R) ** 2;
        const transmission = x => 1 / (1 + F * Math.sin(Math.PI * x) ** 2);
        plot(ctx,w,h,{xLabel:'往返相位 / 2π',yLabel:'透射率',xmin:-1.5,xmax:1.5,ymax:1,
          curves:[{fn:transmission}],marker:{x:p.phase,y:transmission(p.phase)},ticks:6});
        const width = F >= 1 ? fixed(2 * Math.asin(1 / Math.sqrt(F)) / Math.PI, 3) : '未降至半高';
        return result(['透射率',fixed(transmission(p.phase),3)], ['锐度系数',fixed(F,1)],
          ['半高全宽 / 峰间距', width]);
      },
      takeaway: '相位为 2π 的整数倍时，多束透射光同相。提高反射率能保留更多往返项，使共振峰变窄。这里采用对称、无吸收的理想腔。'
    },
    coherence: {
      topic: 1, title: '时间相干｜光谱变宽怎样冲淡条纹',
      intro: '把很多颜色的干涉图样按谱强相加。蓝线是总强度，虚线是上下包络。固定中心波长，增大光谱宽度并观察远离中心的条纹。',
      controls: [control('lambda','中心波长',480,660,5,550,'nm'), control('band','高斯谱宽（半高全宽）',5,80,1,35,'nm'),
        control('distance','当前光程差',0,30,.1,10,'μm')],
      draw(ctx,w,h,p) {
        // Gaussian in optical frequency; convert small wavelength bandwidth to frequency bandwidth.
        const lambda = p.lambda / 1000;
        const length = 2 * Math.sqrt(Math.log(2)) / Math.PI * p.lambda ** 2 / p.band / 1000;
        const envelope = x => Math.exp(-((x / length) ** 2));
        const intensity = x => .5 * (1 + envelope(x) * Math.cos(2 * Math.PI * x / lambda));
        plot(ctx,w,h,{xLabel:'两束光的光程差 / μm',yLabel:'归一化光强',xmin:0,xmax:30,ymax:1,
          curves:[{fn:x=>.5*(1+envelope(x)),color:teal,dash:[5,4]},
            {fn:x=>.5*(1-envelope(x)),color:teal,dash:[5,4]}, {fn:intensity}],
          marker:{x:p.distance,y:intensity(p.distance)}});
        return result(['当前可见度',fixed(envelope(p.distance),3)],['1/e 相干长度',fixed(length,2)+' μm']);
      },
      takeaway: '零光程差处，各频率的干涉项都同相。光程差积累后，不同频率的明暗错开。这里用高斯频谱和小相对带宽近似，1/e 长度的定义以可见度降至 1/e 为准。'
    },
    fiber: {
      topic: 3, title: '阶跃光纤｜入射角超出接收锥会怎样',
      intro: '光从空气进入光纤端面。蓝线展示轴截面内的折线路径。比较入射角与接收半角，找到光从纤芯漏入包层的条件。',
      controls: [control('core','纤芯折射率',1.46,1.60,.005,1.50,''),control('clad','包层折射率',1.37,1.455,.005,1.42,''),
        control('angle','空气中入射角（相对轴线）',4,75,1,25,'°')],
      draw(ctx,w,h,p) {
        const n0 = 1, x0 = w * .21, x1 = w - 18, cy = h * .49, half = Math.min(27,h*.14);
        const top = cy - half, bottom = cy + half;
        const theta = p.angle * radians;
        const inside = Math.asin(n0 * Math.sin(theta) / p.core);
        const critical = Math.asin(p.clad / p.core);
        const numericalAperture = Math.sqrt(p.core ** 2 - p.clad ** 2);
        const acceptance = Math.asin(Math.min(1,numericalAperture / n0));
        const guided = Math.PI/2 - inside >= critical - 1e-10;
        ctx.fillStyle = '#edf5ff';
        ctx.fillRect(x0, top - 35, x1 - x0, 2*half + 70);
        ctx.fillStyle = '#d2e7ff';
        ctx.fillRect(x0, top, x1 - x0, 2*half);
        path(ctx, [[x0,top],[x1,top]], ink, 1);
        path(ctx, [[x0,bottom],[x1,bottom]], ink, 1);
        path(ctx, [[12,cy],[x1,cy]], muted, 1, [5,4]);
        text(ctx,'包层',x1-9,top-18,{align:'right'});
        text(ctx,'纤芯',x1-9,cy-10,{align:'right',color:ink});
        text(ctx,'空气',11,cy+22);
        const airLength = Math.min(x0-8, (cy-31) / Math.tan(theta));
        const entry = [[x0-airLength,cy-airLength*Math.tan(theta)],[x0,cy]];
        path(ctx,entry,blue,2.4);
        let x = x0, y = cy, direction = 1;
        const slope = Math.tan(inside);
        const points = [[x,y]];
        while (x < x1) {
          const boundary = direction > 0 ? bottom : top;
          const nextX = x + Math.abs(boundary - y) / slope;
          if (nextX > x1) {
            points.push([x1,y+direction*slope*(x1-x)]);
            break;
          }
          points.push([nextX,boundary]);
          [x,y] = [nextX,boundary];
          if (!guided) {
            const incidence = Math.PI/2 - inside;
            const outgoing = Math.acos(Math.min(1,p.core*Math.sin(incidence)/p.clad));
            const endX = Math.min(x1,x+34/Math.tan(outgoing));
            path(ctx,[[x,y],[endX,y+direction*(endX-x)*Math.tan(outgoing)]],amber,2.4);
            dot(ctx,x,y);
            break;
          }
          direction *= -1;
        }
        path(ctx,points,blue,2.4);
        text(ctx,guided?'全反射方向留在纤芯':'橙线表示透入包层的分量',w/2,h-20,{align:'center'});
        return result(['计算结果',guided?'纤芯传播':'可向包层透射'], ['接收半角',fixed(acceptance/radians,1)+'°'],
          ['界面临界角',fixed(critical/radians,1)+'°'], ['数值孔径',fixed(numericalAperture,3)]);
      },
      takeaway: '接收半角在空气中相对光纤轴测量。临界角在纤芯内相对界面法线测量。此图跟踪穿过光轴的光线，漏光情况绘出了透射分量。'
    },
    prism: {
      topic: 6, title: '棱镜色散｜不同颜色偏折多少',
      intro: '折射率随波长变化，两次折射使各色光分离。图中曲线给出固定入射角下的总偏折，橙点标出当前波长。',
      controls: [control('apex','棱镜顶角',28,56,1,45,'°'),control('dispersion','色散系数 B',.002,.013,.001,.006,'μm²'),
        control('lambda','读数波长',400,700,5,550,'nm')],
      draw(ctx,w,h,p) {
        const apex = p.apex*radians;
        const index = wavelength => 1.49+p.dispersion/(wavelength/1000)**2;
        const first = Math.asin(index(550)*Math.sin(apex/2));
        const deviation = wavelength => {
          const n = index(wavelength);
          const r1 = Math.asin(Math.sin(first)/n);
          const second = Math.asin(n*Math.sin(apex-r1));
          return (first+second-apex)/radians;
        };
        const value = deviation(p.lambda), range = deviation(400)-deviation(700), offset = Math.floor(deviation(700)-1);
        plot(ctx,w,h,{xLabel:'真空波长 / nm',yLabel:'总偏折 − '+offset+'°',xmin:400,xmax:700,ymax:Math.ceil(range+2),
          curves:[{fn:x=>deviation(x)-offset}],marker:{x:p.lambda,y:value-offset}});
        return result(['折射率',fixed(index(p.lambda),4)],['总偏折',fixed(value,2)+'°'],
          ['400 与 700 nm 的偏折差',fixed(range,2)+'°']);
      },
      takeaway: '固定入射角，短波通常有更大的折射率和偏折。模型采用可见区 Cauchy 关系，并让 550 nm 光以最小偏向角条件入射。纵轴减去常数，以便显示颜色之间的角度差。'
    },
    absorption: {
      topic: 6, title: '光吸收｜每走相等距离损失相同比例',
      intro: '蓝线是透射光强随介质深度的变化。改变吸收系数或介质厚度，用橙点读出透射率。',
      controls: [control('alpha','吸收系数 α',0,3,.05,.6,'cm⁻¹'),control('length','样品厚度',.1,6,.1,2,'cm')],
      draw(ctx,w,h,p) {
        const fn = x => Math.exp(-p.alpha*x);
        const T = fn(p.length);
        plot(ctx,w,h,{xLabel:'介质内距离 / cm',yLabel:'透射率 I/I₀',xmin:0,xmax:6,ymax:1,
          curves:[{fn}],marker:{x:p.length,y:T}});
        return result(['透射率',fixed(100*T,2)+'%'],['吸收比例',fixed(100*(1-T),2)+'%'],
          ['1/e 衰减长度',p.alpha ? fixed(1/p.alpha,2)+' cm' : '∞']);
      },
      takeaway: '同一种均匀介质中，每多走一段固定距离，光强乘上相同的因子。此处忽略界面反射和散射。'
    },
    scattering: {
      topic: 6, title: '瑞利散射｜为什么短波更易向侧面散射',
      intro: '保持粒子和探测方向不变，只改变探测波长。蓝线给出散射强度相对 550 nm 的大小。',
      controls: [control('lambda','探测波长',400,700,5,450,'nm'),control('reference','比较波长',400,700,5,650,'nm')],
      draw(ctx,w,h,p) {
        const fn = x => (550/x)**4;
        plot(ctx,w,h,{xLabel:'真空波长 / nm',yLabel:'散射强度 / 550 nm 散射强度',xmin:400,xmax:700,ymax:4,
          curves:[{fn}],marker:{x:p.lambda,y:fn(p.lambda)}});
        return result(['探测波长的相对强度',fixed(fn(p.lambda),2)],['比较波长的相对强度',fixed(fn(p.reference),2)],
          ['两者强度之比',fixed(fn(p.lambda)/fn(p.reference),2)]);
      },
      takeaway: '粒子远小于波长且远离共振时，散射强度近似随波长的四次方倒数增长。图中假定不同波长的入射光强相同。'
    },
    photoelectric: {
      topic: 7, title: '光电效应｜光子能量和逸出功',
      intro: '蓝线从阈值开始，给出不同光频率对应的光电子最大动能。橙点表示当前入射频率。改变材料逸出功，观察阈值怎样移动。',
      controls: [control('work','材料逸出功',1.5,5.5,.1,2.3,'eV'),control('frequency','光频率',2,18,.2,7,'×10¹⁴ Hz')],
      draw(ctx,w,h,p) {
        const hInUnits = .4135667696, threshold = p.work/hInUnits;
        const kinetic = x => hInUnits*x-p.work;
        const excess = kinetic(p.frequency);
        const curves = [{fn:x=>x<threshold ? -1 : kinetic(x)}];
        plot(ctx,w,h,{xLabel:'入射频率 / 10¹⁴ Hz',yLabel:'最大初动能 / eV',xmin:2,xmax:18,ymax:6,
          curves,marker:excess>=0?{x:p.frequency,y:excess}:undefined});
        return result(['阈频',fixed(threshold,2)+' × 10¹⁴ Hz'],['光子能量',fixed(hInUnits*p.frequency,2)+' eV'],
          ['光电子最大初动能',excess>=0?fixed(excess,2)+' eV':'无光电子逸出']);
      },
      takeaway: '频率决定一个光子的能量。扣除克服逸出功所需的能量，余量才可能成为电子动能。图中低于阈频的区域没有光电子。'
    },
    laser: {
      topic: 8, title: '激光纵模｜腔长决定可容纳的频率',
      intro: '蓝线表示增益包络，灰虚线表示统一阈值。蓝色竖线对应可能达到阈值的纵模，浅灰竖线对应增益不足的纵模。',
      controls: [control('length','腔长',.10,1.0,.05,.35,'m'),control('width','增益谱半高全宽',.3,3,.1,1.8,'GHz'),
        control('threshold','阈值 / 峰值增益',.2,.85,.05,.45,'')],
      draw(ctx,w,h,p) {
        const spacing = .299792458 / (2*p.length);
        const gain = x => Math.exp(-4*Math.log(2)*(x/p.width)**2);
        const xmax = 2.4, n = Math.floor(xmax/spacing);
        const curves = [{fn:gain},{fn:()=>p.threshold,color:muted,dash:[5,4]}];
        plot(ctx,w,h,{xLabel:'相对增益峰中心的频率 / GHz',yLabel:'归一化小信号增益',xmin:-xmax,xmax,ymax:1,curves});
        const X = x => 49+(w-21-49)*(x+xmax)/(2*xmax);
        const Y = y => h-53-(h-53-35)*y;
        let active = 0;
        for(let m=-n;m<=n;++m) {
          const x=m*spacing, y=gain(x), passes=y>=p.threshold;
          if(passes) active+=1;
          path(ctx,[[X(x),Y(0)],[X(x),Y(y)]],passes?blue:'#9eb5cb',passes?2.4:1);
        }
        return result(['自由光谱范围',fixed(spacing,3)+' GHz'],['超过阈值的候选纵模',active+' 个']);
      },
      takeaway: '空气腔越长，相邻纵模间隔越小。图中假定增益峰中心恰好对准一个模，且各模损耗相同。实际是否同时振荡还受模式竞争等影响。'
    }
  };

  Object.assign(window.OpticsLabs, extras);
})();

