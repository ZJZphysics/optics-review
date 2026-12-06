/* Display equations keyed by chapter and by topic order in content.js. */
(() => {
  const eq = (strings) => strings.raw[0].trim().split(/\r?\n/).map(line => line.trim());
  window.OpticsEquations = {
    1: [
      eq`\mathcal L=\int n\,\mathrm ds,\qquad \mathcal L=ns\ \text{（均匀介质）}
        \Delta\phi=\frac{2\pi}{\lambda_0}\Delta\mathcal L+\Delta\phi_{\mathrm{extra}}
        I=I_1+I_2+2\sqrt{I_1 I_2}\cos\Delta\phi
        V=\frac{I_{\max}-I_{\min}}{I_{\max}+I_{\min}}`,
      eq`\Delta\mathcal L\simeq d\sin\theta\simeq \frac{dy}{L}
        y_m^{\text{亮}}=\frac{m\lambda L}{d}
        y_m^{\text{暗}}=\left(m+\frac12\right)\frac{\lambda L}{d}
        \Delta y=\frac{\lambda L}{d}`,
      eq`\Delta\mathcal L=2nt\cos r
        2nt\cos r=m\lambda_0\qquad\text{（反射暗）}
        2nt\cos r=\left(m+\frac12\right)\lambda_0\qquad\text{（反射亮）}`,
      eq`t\simeq t_0+\frac{r^2}{2R}
        D_{m+p}^{\,2}-D_m^{\,2}=4pR\lambda_0
        N\lambda_0=2\lvert\Delta d\rvert`,
      eq`\phi=\frac{4\pi nt\cos r}{\lambda_0},\qquad \phi_m=2\pi m
        \frac{I}{I_{\max}}=\frac{1}{1+F\sin^2\left(\frac{\phi}{2}\right)}
        F=\frac{4R}{(1-R)^2}`
    ],
    2: [
      eq`U(P)\propto \iint_{\mathcal A} U(Q)K(\theta)\frac{\mathrm e^{\mathrm i kr}}{r}\,\mathrm dS
        F\simeq\frac{a^2}{\lambda z}`,
      eq`\rho_k^{\,2}\simeq\frac{k\lambda ab}{a+b}
        \rho_k^{\,2}\simeq k\lambda b\qquad(a\to\infty)`,
      eq`u=\frac{\pi a\sin\theta}{\lambda}
        \frac{I(\theta)}{I(0)}=\left(\frac{\sin u}{u}\right)^2
        a\sin\theta=m\lambda,\qquad m=\pm1,\pm2,\ldots
        w_0\simeq\frac{2f\lambda}{a}`,
      eq`\theta_1\simeq 1.22\,\frac{\lambda}{D},\qquad r_1\simeq 1.22\,\frac{f\lambda}{D}
        \theta_{\mathrm R}\simeq 1.22\,\frac{\lambda}{D}`,
      eq`d\sin\theta=m\lambda\qquad\text{（正入射）}
        a\sin\theta=p\lambda,\qquad p\ne 0
        m=\frac{pd}{a}\qquad\text{（缺级）}
        2d_{hkl}\sin\theta=m\lambda\qquad\text{（布拉格条件）}`
    ],
    3: [
      eq`\delta\int n\,\mathrm ds=0
        i=r\qquad\text{（反射）}
        n_1\sin i=n_2\sin r\qquad\text{（折射）}`,
      eq`i_{\mathrm c}=\arcsin\left(\frac{n_2}{n_1}\right),\qquad n_1>n_2
        \frac{d_{\mathrm{app}}}{d_{\mathrm{true}}}\simeq\frac{n_2}{n_1}
        n=\frac{\sin\left(\frac{A+\delta_{\min}}{2}\right)}{\sin\left(\frac A2\right)}`,
      [],
      eq`\frac{n_2}{s'}-\frac{n_1}{s}=\frac{n_2-n_1}{R}`,
      eq`\frac{1}{s}+\frac{1}{s'}=\frac{1}{f}
        m=-\frac{s'}{s}
        f>0\ \text{（会聚）},\qquad f<0\ \text{（发散）}`,
      eq`\Phi=\frac1f
        H=n(y_1u_2-y_2u_1)`
    ],
    4: [
      eq`D=25\,\mathrm{cm}
        M_{\infty}\simeq\frac{D}{f},\qquad M_D\simeq1+\frac{D}{f}`,
      eq`\lvert M\rvert\simeq\frac{\Delta}{f_{\mathrm{obj}}}\frac{D}{f_{\mathrm{eye}}}`,
      eq`L=f_{\mathrm{obj}}+f_{\mathrm{eye}}
        M=-\frac{f_{\mathrm{obj}}}{f_{\mathrm{eye}}}
        f_{\mathrm{eye}}>0\ \text{（开普勒）},\qquad f_{\mathrm{eye}}<0\ \text{（伽利略）}`,
      [],
      eq`\mathrm{NA}=n\sin u
        N=\frac{f}{D},\qquad E_{\text{像面}}\propto \frac{1}{N^2}`,
      eq`\theta_{\mathrm R}\simeq1.22\,\frac{\lambda}{D}
        d_{\mathrm R}\simeq0.61\,\frac{\lambda_0}{\mathrm{NA}}
        R=\frac{\lambda}{\Delta\lambda}=\lvert m\rvert N`
    ],
    5: [
      eq`E_x=A\cos\omega t,\qquad E_y=B\cos(\omega t+\delta)
        \delta=0\ \text{或}\ \pi\qquad\text{（线偏振）}
        A=B,\quad \delta=\pm\frac{\pi}{2}\qquad\text{（圆偏振）}`,
      eq`I=I_0\cos^2\theta
        I=\frac{I_{\mathrm{in}}}{2}\qquad\text{（自然光入射）}
        P=\frac{I_{\max}-I_{\min}}{I_{\max}+I_{\min}}`,
      eq`\tan i_{\mathrm B}=\frac{n_2}{n_1}
        r_p(i_{\mathrm B})=0,\qquad i_{\mathrm B}+r=90^\circ`,
      eq`v_{\mathrm p}=\frac{c}{n}
        n_{\mathrm o}=n_{\mathrm{e,eff}}\qquad\text{（沿光轴传播）}`,
      eq`\delta=\frac{2\pi}{\lambda_0}\Delta n\,t
        t_{\lambda/4}=\frac{\lambda_0}{4\lvert\Delta n\rvert}
        t_{\lambda/2}=\frac{\lambda_0}{2\lvert\Delta n\rvert}`,
      eq`\mathbf J=\begin{pmatrix} A \\ B\mathrm e^{\mathrm i\delta}\end{pmatrix}
        \frac{I}{I_{\mathrm{ref}}}=\sin^2(2\alpha)\sin^2\left(\frac{\delta}{2}\right)`
    ],
    6: [
      eq`\frac{\mathrm dI}{\mathrm dz}=-\alpha I
        I(z)=I(0)\,\mathrm e^{-\alpha z},\qquad z_{1/\mathrm e}=\frac{1}{\alpha}`,
      eq`I_{\mathrm{scat}}\propto\frac{1}{\lambda^4}`,
      eq`v_{\mathrm p}=\frac{c}{n},\qquad \lambda_{\mathrm{med}}=\frac{\lambda_0}{n}
        \frac{\mathrm dn}{\mathrm d\lambda_0}<0\qquad\text{（正常色散）}`
    ],
    7: [
      eq`E=h\nu=\frac{hc}{\lambda_0},\qquad p=\frac{h}{\lambda_0}
        \lambda_{\max}T\simeq 2.898\times10^{-3}\,\mathrm{m\,K}`,
      eq`K_{\max}=h\nu-W
        \nu_0=\frac W h,\qquad eU_{\mathrm s}=K_{\max}`,
      eq`\Delta\lambda=\frac{h}{m_{\mathrm e}c}(1-\cos\theta)
        P\propto\lvert\psi_1+\psi_2\rvert^2`
    ],
    8: [
      eq`h\nu\simeq E_2-E_1
        G_{\mathrm{rt}}\,T_{\mathrm{rt}}=1\qquad\text{（阈值）}`,
      eq`P=\varepsilon_0\left(\chi^{(1)}E+\chi^{(2)}E^2+\cdots\right)
        \cos^2\omega t=\frac{1+\cos(2\omega t)}{2}`,
      eq`I=\lvert O+R\rvert^2=\lvert O\rvert^2+\lvert R\rvert^2+OR^*+O^*R
        f_x\simeq\frac{x}{\lambda f}`
    ]
  };
})();

