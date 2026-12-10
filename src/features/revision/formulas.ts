// Formula sheet data set. `formula` holds LaTeX without surrounding
// dollar signs; wrap it (for example in $...$) before rendering.

export type FormulaSubject =
  | "Physics"
  | "Chemistry"
  | "Mathematics"
  | "Biology"
  | "English";

export interface FormulaEntry {
  id: string;
  subject: FormulaSubject;
  title: string;
  formula: string;
  note: string;
}

export const formulas: FormulaEntry[] = [
  /* ------------------------------ Physics (14) ------------------------------ */
  {
    id: "physics-kinematics",
    subject: "Physics",
    title: "Equations of motion",
    formula: String.raw`v=u+at,\qquad s=ut+\frac{1}{2}at^2,\qquad v^2=u^2+2as`,
    note: "These equations apply to motion with constant acceleration along a straight line.",
  },
  {
    id: "physics-newtons-second-law",
    subject: "Physics",
    title: "Newton's second law",
    formula: String.raw`\vec{F}=m\vec{a}=\frac{d\vec{p}}{dt}`,
    note: "The net force on an object equals its mass times its acceleration.",
  },
  {
    id: "physics-work-energy",
    subject: "Physics",
    title: "Work-energy theorem",
    formula: String.raw`W_{\mathrm{net}}=\Delta K=\frac{1}{2}mv^2-\frac{1}{2}mu^2`,
    note: "The net work done on an object equals its change in kinetic energy.",
  },
  {
    id: "physics-circular-motion",
    subject: "Physics",
    title: "Uniform circular motion",
    formula: String.raw`a_c=\frac{v^2}{r}=\omega^2 r,\qquad F_c=m\frac{v^2}{r}`,
    note: "In uniform circular motion the net force points toward the centre.",
  },
  {
    id: "physics-gravitation",
    subject: "Physics",
    title: "Gravitation and orbital speed",
    formula: String.raw`F=G\frac{m_1m_2}{r^2},\qquad v_o=\sqrt{\frac{GM}{r}}`,
    note: "Gravity between two point masses falls as the inverse square of their separation.",
  },
  {
    id: "physics-heat-engine",
    subject: "Physics",
    title: "Heat engine efficiency",
    formula: String.raw`\eta=\frac{W}{Q_h}=1-\frac{Q_c}{Q_h},\qquad \eta_{\mathrm{Carnot}}=1-\frac{T_c}{T_h}`,
    note: "Temperatures in the Carnot efficiency formula must be in kelvin.",
  },
  {
    id: "physics-coulomb-law",
    subject: "Physics",
    title: "Coulomb's law",
    formula: String.raw`F=\frac{1}{4\pi\varepsilon_0}\frac{q_1q_2}{r^2}`,
    note: "The force is repulsive when the charges have the same sign.",
  },
  {
    id: "physics-resistance-combination",
    subject: "Physics",
    title: "Series and parallel resistance",
    formula: String.raw`R_s=R_1+R_2+\cdots,\qquad \frac{1}{R_p}=\frac{1}{R_1}+\frac{1}{R_2}+\cdots`,
    note: "Series resistances add directly, while parallel resistances add as reciprocals.",
  },
  {
    id: "physics-emf-ac-reactance",
    subject: "Physics",
    title: "EMF and AC reactance",
    formula: String.raw`\mathcal{E}=V+Ir,\qquad X_L=\omega L,\qquad X_C=\frac{1}{\omega C}`,
    note: "Here V is the terminal potential difference and r is the internal resistance of the source.",
  },
  {
    id: "physics-lens-formula",
    subject: "Physics",
    title: "Lens formula",
    formula: String.raw`\frac{1}{f}=\frac{1}{v}-\frac{1}{u}`,
    note: "This lens formula uses the Cartesian sign convention with positive distances to the right of the lens.",
  },
  {
    id: "physics-photoelectric-effect",
    subject: "Physics",
    title: "Photoelectric effect",
    formula: String.raw`K_{\max}=h\nu-\phi,\qquad eV_0=h\nu-\phi`,
    note: "Emission requires the photon energy to be at least the work function.",
  },
  {
    id: "physics-radioactive-decay",
    subject: "Physics",
    title: "Radioactive decay",
    formula: String.raw`N=N_0e^{-\lambda t},\qquad T_{1/2}=\frac{\ln 2}{\lambda}`,
    note: "The half-life is the time taken for half the nuclei to decay.",
  },
  {
    id: "physics-shm",
    subject: "Physics",
    title: "Simple harmonic motion",
    formula: String.raw`x=A\sin(\omega t+\phi),\qquad a=-\omega^2x,\qquad \omega=\sqrt{\frac{k}{m}}`,
    note: "The angular frequency shown is for a mass on a spring.",
  },
  {
    id: "physics-torque",
    subject: "Physics",
    title: "Torque",
    formula: String.raw`\tau=rF\sin\theta,\qquad \tau=I\alpha`,
    note: "Here theta is the angle between the position vector and the force.",
  },

  /* ----------------------------- Chemistry (12) ----------------------------- */
  {
    id: "chemistry-molarity",
    subject: "Chemistry",
    title: "Molarity",
    formula: String.raw`M=\frac{n_{\text{solute}}}{V_{\text{solution}}}`,
    note: "Molarity is measured in moles of solute per litre of solution.",
  },
  {
    id: "chemistry-ph",
    subject: "Chemistry",
    title: "pH and pOH",
    formula: String.raw`\mathrm{pH}=-\log_{10}[H^+],\qquad \mathrm{pH}+\mathrm{pOH}=14\ \text{at}\ 298\ \mathrm{K}`,
    note: "At 298 K the pH and pOH of an aqueous solution add to 14.",
  },
  {
    id: "chemistry-kp-kc",
    subject: "Chemistry",
    title: "Relationship between Kp and Kc",
    formula: String.raw`K_p=K_c(RT)^{\Delta n_g}`,
    note: "Delta n_g is gaseous product moles minus gaseous reactant moles.",
  },
  {
    id: "chemistry-arrhenius",
    subject: "Chemistry",
    title: "Arrhenius equation",
    formula: String.raw`k=Ae^{-E_a/(RT)},\qquad \ln k=\ln A-\frac{E_a}{RT}`,
    note: "A rate constant increases as temperature rises when the activation energy is positive.",
  },
  {
    id: "chemistry-zero-order",
    subject: "Chemistry",
    title: "Zero order integrated rate law",
    formula: String.raw`[A]=[A]_0-kt,\qquad t_{1/2}=\frac{[A]_0}{2k}`,
    note: "For a zero order reaction the half-life depends on the initial concentration.",
  },
  {
    id: "chemistry-first-order",
    subject: "Chemistry",
    title: "First order integrated rate law",
    formula: String.raw`\ln[A]=\ln[A]_0-kt,\qquad t_{1/2}=\frac{\ln 2}{k}`,
    note: "For a first order reaction the half-life is independent of the initial concentration.",
  },
  {
    id: "chemistry-raoults-law",
    subject: "Chemistry",
    title: "Raoult's law for an ideal solution",
    formula: String.raw`P_A=x_AP_A^{\circ},\qquad P_{\text{total}}=x_AP_A^{\circ}+x_BP_B^{\circ}`,
    note: "This relation applies to an ideal solution of volatile liquids.",
  },
  {
    id: "chemistry-vanthoff",
    subject: "Chemistry",
    title: "van't Hoff equations",
    formula: String.raw`\Pi V=nRT,\qquad \ln\frac{K_2}{K_1}=\frac{\Delta H^{\circ}}{R}\left(\frac{1}{T_1}-\frac{1}{T_2}\right)`,
    note: "The first relation is for osmotic pressure and the second links equilibrium constants at two temperatures.",
  },
  {
    id: "chemistry-nernst",
    subject: "Chemistry",
    title: "Nernst equation",
    formula: String.raw`E=E^{\circ}-\frac{RT}{nF}\ln Q,\qquad E=E^{\circ}-\frac{0.0591}{n}\log_{10}Q\ \text{at}\ 298\ \mathrm{K}`,
    note: "Here n is the number of electrons transferred in the reaction.",
  },
  {
    id: "chemistry-lattice-enthalpy",
    subject: "Chemistry",
    title: "Lattice enthalpy (Born-Landé idea)",
    formula: String.raw`\left|U\right|=\frac{N_A\mathcal{M}z_+z_-e^2}{4\pi\varepsilon_0r_0}\left(1-\frac{1}{n}\right)`,
    note: "The lattice magnitude grows with charge product and falls with ionic separation.",
  },
  {
    id: "chemistry-henderson-hasselbalch",
    subject: "Chemistry",
    title: "Henderson-Hasselbalch equation",
    formula: String.raw`\mathrm{pH}=\mathrm{p}K_a+\log_{10}\frac{[A^-]}{[HA]}`,
    note: "The ratio is the concentration of conjugate base to that of the weak acid.",
  },
  {
    id: "chemistry-ideal-gas",
    subject: "Chemistry",
    title: "Ideal gas equation",
    formula: String.raw`PV=nRT`,
    note: "Pressure and temperature must use units consistent with the gas constant in use.",
  },

  /* ---------------------------- Mathematics (16) ---------------------------- */
  {
    id: "maths-quadratic-roots",
    subject: "Mathematics",
    title: "Quadratic formula and discriminant",
    formula: String.raw`x=\frac{-b\pm\sqrt{b^2-4ac}}{2a},\qquad D=b^2-4ac`,
    note: "When D is greater than zero the quadratic has two distinct real roots.",
  },
  {
    id: "maths-ap-sum",
    subject: "Mathematics",
    title: "Sum of an arithmetic progression",
    formula: String.raw`S_n=\frac{n}{2}\left[2a+(n-1)d\right]`,
    note: "This sum has n terms with first term a and common difference d.",
  },
  {
    id: "maths-gp-agp-sums",
    subject: "Mathematics",
    title: "Sums of geometric and arithmetico-geometric progressions",
    formula: String.raw`S_n^{\mathrm{GP}}=a\frac{r^n-1}{r-1}\ \text{for}\ r\ne 1,\qquad S_n^{\mathrm{GP}}=na\ \text{for}\ r=1,\qquad S_{\infty}^{\mathrm{AGP}}=\frac{a}{1-r}+\frac{dr}{(1-r)^2}\ \text{for}\ |r|<1`,
    note: "The AGP formula shown is for the sum to infinity when r lies between minus 1 and 1.",
  },
  {
    id: "maths-binomial-theorem",
    subject: "Mathematics",
    title: "Binomial theorem",
    formula: String.raw`(a+b)^n=\sum_{k=0}^{n}\binom{n}{k}a^{n-k}b^k`,
    note: "Here n is a nonnegative integer and the sum runs over all terms in the expansion.",
  },
  {
    id: "maths-bayes-theorem",
    subject: "Mathematics",
    title: "Bayes' theorem",
    formula: String.raw`P(A_i\mid B)=\frac{P(B\mid A_i)P(A_i)}{\sum_{j}P(B\mid A_j)P(A_j)}`,
    note: "The denominator uses the law of total probability for the event B.",
  },
  {
    id: "maths-derivative-rules",
    subject: "Mathematics",
    title: "Derivative rules",
    formula: String.raw`\frac{d}{dx}x^n=nx^{n-1},\quad \frac{d}{dx}(uv)=u\frac{dv}{dx}+v\frac{du}{dx},\quad \frac{d}{dx}\ln x=\frac{1}{x},\quad \frac{d}{dx}e^x=e^x,\quad \frac{d}{dx}\sin x=\cos x,\quad \frac{d}{dx}\cos x=-\sin x`,
    note: "These rules cover powers, products, logarithms, exponentials and trigonometric functions.",
  },
  {
    id: "maths-integrals-power-log-exp",
    subject: "Mathematics",
    title: "Integrals of powers, 1/x and e^x",
    formula: String.raw`\int x^n\,dx=\frac{x^{n+1}}{n+1}+C\ (n\ne-1),\quad \int\frac{dx}{x}=\ln|x|+C,\quad \int e^x\,dx=e^x+C`,
    note: "The power rule shown requires n not equal to minus 1.",
  },
  {
    id: "maths-integrals-trig",
    subject: "Mathematics",
    title: "Integrals of sin and cos",
    formula: String.raw`\int\sin x\,dx=-\cos x+C,\quad \int\cos x\,dx=\sin x+C`,
    note: "C is the constant of integration.",
  },
  {
    id: "maths-definite-integral-properties",
    subject: "Mathematics",
    title: "Definite integral properties",
    formula: String.raw`\int_a^b f(x)\,dx=-\int_b^a f(x)\,dx,\qquad \int_0^a f(x)\,dx=\int_0^a f(a-x)\,dx`,
    note: "Swapping the upper and lower limits changes the sign of the integral.",
  },
  {
    id: "maths-area-under-curve",
    subject: "Mathematics",
    title: "Area between a curve and the x-axis",
    formula: String.raw`A=\int_a^b |y|\,dx`,
    note: "This gives the geometric area between the curve and the x-axis from a to b.",
  },
  {
    id: "maths-section-formula",
    subject: "Mathematics",
    title: "Section formula",
    formula: String.raw`x=\frac{mx_2+nx_1}{m+n},\qquad y=\frac{my_2+ny_1}{m+n}`,
    note: "Here the point divides the segment internally in the ratio m to n starting from the first point.",
  },
  {
    id: "maths-distance-point-line",
    subject: "Mathematics",
    title: "Distance from a point to a line",
    formula: String.raw`d=\frac{|Ax_0+By_0+C|}{\sqrt{A^2+B^2}}`,
    note: "Here the point coordinates are substituted into the line equation Ax + By + C = 0.",
  },
  {
    id: "maths-probability-addition",
    subject: "Mathematics",
    title: "Addition law of probability",
    formula: String.raw`P(A\cup B)=P(A)+P(B)-P(A\cap B)`,
    note: "Subtract the overlap so outcomes in both events are not counted twice.",
  },
  {
    id: "maths-probability-multiplication",
    subject: "Mathematics",
    title: "Multiplication law of probability",
    formula: String.raw`P(A\cap B)=P(A)P(B\mid A)`,
    note: "This form holds for any two events when P(A) is positive.",
  },
  {
    id: "maths-complex-modulus",
    subject: "Mathematics",
    title: "Modulus of a complex number",
    formula: String.raw`|z|=\sqrt{a^2+b^2},\qquad z=a+ib`,
    note: "Here a and b are the real and imaginary parts of z.",
  },
  {
    id: "maths-am-gm",
    subject: "Mathematics",
    title: "AM-GM inequality",
    formula: String.raw`\frac{x_1+\cdots+x_n}{n}\ge\sqrt[n]{x_1\cdots x_n}`,
    note: "For nonnegative numbers the arithmetic mean is at least the geometric mean.",
  },

  /* ------------------------------ Biology (4) ------------------------------ */
  {
    id: "biology-hardy-weinberg",
    subject: "Biology",
    title: "Hardy-Weinberg equilibrium",
    formula: String.raw`p^2+2pq+q^2=1,\qquad p+q=1`,
    note: "Allele frequencies stay constant across generations under ideal conditions with no evolution.",
  },
  {
    id: "biology-exponential-growth",
    subject: "Biology",
    title: "Exponential population growth",
    formula: String.raw`\frac{dN}{dt}=rN,\qquad N_t=N_0e^{rt}`,
    note: "Here N is population size and r is the per capita growth rate.",
  },
  {
    id: "biology-logistic-growth",
    subject: "Biology",
    title: "Logistic population growth",
    formula: String.raw`\frac{dN}{dt}=rN\left(1-\frac{N}{K}\right)`,
    note: "Here K is the carrying capacity of the environment.",
  },
  {
    id: "biology-productivity",
    subject: "Biology",
    title: "Net primary productivity",
    formula: String.raw`\mathrm{NPP}=\mathrm{GPP}-R`,
    note: "Net primary productivity is gross primary productivity minus respiration losses by producers.",
  },

  /* ------------------------------ English (2) ------------------------------ */
  {
    id: "english-subject-verb-agreement",
    subject: "English",
    title: "Subject-verb agreement with singular and plural subjects",
    formula: String.raw`\text{singular subject}\rightarrow\text{singular verb},\qquad \text{plural subject}\rightarrow\text{plural verb}`,
    note: "A singular subject takes a singular verb, and a plural subject takes a plural verb.",
  },
  {
    id: "english-compound-subjects",
    subject: "English",
    title: "Subject-verb agreement with compound subjects",
    formula: String.raw`\text{subjects joined by and}\rightarrow\text{plural verb}`,
    note: "Subjects joined by and usually take a plural verb unless they name one idea.",
  },
];

/** Alias with the same entries, for consumers that prefer this name. */
export const formulaEntries: FormulaEntry[] = formulas;
