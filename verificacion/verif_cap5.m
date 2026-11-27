% verif_cap5.m — Verificación de los ejercicios del Capítulo 5 (Medios de transmisión)
clc; fprintf('=== Verificación Capítulo 5 ===\n');
c = 299792458;
% 5.1 Longitud de onda
for f = [1e6 100e6 2.4e9 12e9]
  fprintf('5.1: f=%.4g Hz -> lambda=%.4g m\n', f, c/f);
end
% 5.2 Presupuesto de fibra
L = 80; a = 0.22; At = L*a + 2*0.5 + 8*0.1; fprintf('5.2: atenuación total=%.2f dB, Pr=%.2f dBm, margen=%.2f dB\n', At, 0 - At, (0 - At) - (-28));
% 5.3 Coaxial RG-6 (modelo 0,66*sqrt(f MHz) dB/100 m)
ac = 0.66*sqrt(600); fprintf('5.3: alfa=%.3f dB/100 m, en 50 m=%.3f dB\n', ac, ac*0.5);
fprintf('     comprobación modelo: 1 MHz=%.2f, 100 MHz=%.2f, 2150 MHz=%.2f dB/100 m (UIT: 0,66 / ~6,6 / 32,47)\n', 0.66, 0.66*10, 0.66*sqrt(2150));
% 5.4 Cat 6 (modelo 1,808*sqrt(f)+0,017*f+0,2/sqrt(f) dB/100 m)
il = @(f) 1.808*sqrt(f) + 0.017*f + 0.2./sqrt(f);
fprintf('5.4: IL(100 MHz)=%.3f dB/100 m, en 90 m=%.3f dB; IL(250 MHz)=%.2f dB/100 m\n', il(100), il(100)*0.9, il(250));
% 5.5 Fibra multimodo de salto de índice
n1 = 1.48; n2 = 1.46; L = 1000;
tc = asind(n2/n1); AN = sqrt(n1^2 - n2^2); ta = asind(AN); dt = L*n1/c*(n1/n2 - 1);
fprintf('5.5: angulo critico=%.2f, AN=%.4f, aceptacion=%.2f grados, dt=%.2f ns, Rbmax=%.2f Mb/s\n', tc, AN, ta, dt*1e9, 1/(2*dt)/1e6);
% 5.6 Pérdida en espacio libre
fspl = @(dkm, fMHz) 32.44 + 20*log10(dkm) + 20*log10(fMHz);
fprintf('5.6: FSPL(1 km, 2400 MHz)=%.2f dB\n', fspl(1, 2400));
% 5.7 Presupuesto de enlace de microondas
L7 = fspl(40, 7000); Pr = 30 + 30 + 30 - L7 - 2 - 2 - 3;
fprintf('5.7: FSPL=%.2f dB, Pr=%.2f dBm, margen=%.2f dB\n', L7, Pr, Pr - (-80));
% 5.8 Latencia GEO y LEO (satélite en el cenit)
for h = [35786 550 480]
  fprintf('5.8: h=%d km: ida (tierra-sat-tierra)=%.2f ms, ida y vuelta=%.2f ms\n', h, 2*h*1e3/c*1e3, 4*h*1e3/c*1e3);
end
% 5.9 Distancia y elevación al TKSat-1 desde Cochabamba
R = 6378.137; r = 42164.17; lat = -17.39; lon = -66.16; lons = -87.2;
cg = cosd(lat)*cosd(lon - lons); d = sqrt(R^2 + r^2 - 2*R*r*cg); el = atand((cg - R/r)/sqrt(1 - cg^2));
fprintf('5.9: distancia=%.1f km, elevación=%.2f grados, retardo=%.2f ms, FSPL(12 GHz)=%.2f dB\n', d, el, d*1e3/c*1e3, fspl(d, 12000));
fprintf('     Starlink a 550 km en el cenit: FSPL(12 GHz)=%.2f dB, diferencia=%.2f dB\n', fspl(550, 12000), fspl(d, 12000) - fspl(550, 12000));
% 5.10 Antena parabólica
D = 1.2; f = 12e9; eta = 0.6; lam = c/f; G = eta*(pi*D/lam)^2;
fprintf('5.10: lambda=%.4f m, G=%.1f = %.2f dBi, ancho de haz=%.2f grados\n', lam, G, 10*log10(G), 70*lam/D);
% 5.11 Dipolo
fprintf('5.11: lambda/2 a 100 MHz=%.3f m, físico (k=0,95)=%.3f m; monopolo lambda/4=%.3f m\n', c/100e6/2, 0.95*c/100e6/2, c/100e6/4);
% Propuestos
fprintf('P1: lambda(1575,42 MHz)=%.4f m\n', c/1575.42e6);
fprintf('P2: fibra 50 km a 0,36 dB/km = %.1f dB\n', 50*0.36);
fprintf('P3: FSPL(10 km, 5800 MHz)=%.2f dB\n', fspl(10, 5800));
fprintf('P4: RTT GEO=%.1f ms\n', 4*35786e3/c*1e3);
fprintf('P5: G parabólica 0,6 m a 12 GHz (eta=0,6)=%.2f dBi\n', 10*log10(0.6*(pi*0.6/(c/12e9))^2));
fprintf('P6: AN n1=1,5 n2=1,48: %.4f\n', sqrt(1.5^2 - 1.48^2));
fprintf('=== Fin ===\n');
