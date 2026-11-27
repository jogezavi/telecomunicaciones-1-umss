% verif_cap4b.m — Verificación de los ejercicios 4.15 a 4.20 (circuitos de modulación)
clc; fprintf('=== Verificación Capítulo 4 (parte B) ===\n');
% 4.15 SSB: banda ocupada
fc = 14.200e6; fa1 = 300; fa2 = 3000;
fprintf('4.15: USB de %.4f a %.4f MHz, B=%.1f kHz; AM B=%.1f kHz; relación=%.3f\n', (fc+fa1)/1e6, (fc+fa2)/1e6, (fa2-fa1)/1e3, 2*fa2/1e3, 2*fa2/(fa2-fa1));
% 4.16 Supresión de portadora
Vbl = 1; S = 40; Vres = Vbl*10^(-S/20);
fprintf('4.16: portadora residual=%.4f V; potencia relativa=%.1f dBc; con 60 dB: %.5f V\n', Vres, -S, Vbl*10^(-60/20));
% 4.17 Oscilador local y relación de capacitancias
fmin = 540; fmax = 1600; FI = 455;
fprintf('4.17: OL de %d a %d kHz; Cmax/Cmin RF=%.3f, OL=%.4f\n', fmin+FI, fmax+FI, (fmax/fmin)^2, ((fmax+FI)/(fmin+FI))^2);
% 4.18 Armstrong
df1 = 25; fc1 = 200e3; dfo = 75e3; N = dfo/df1;
fprintf('4.18: N=%d, fc tras multiplicar=%.0f MHz, fOL para 100 MHz=%.0f MHz\n', N, N*fc1/1e6, N*fc1/1e6 - 100);
% 4.19 PLL
Kv = 20e3; fprintf('4.19: Vpico=%.2f V\n', 75e3/Kv);
% 4.20 Varactor
L = 1e-6; C1 = 25e-12; Cv = 25e-12; dC = 1e-12;
f = @(C) 1./(2*pi*sqrt(L*C));
f0 = f(C1+Cv); fa = f(C1+Cv-dC); fb = f(C1+Cv+dC);
fprintf('4.20: f0=%.4f MHz, f(C-dC)=%.4f MHz, f(C+dC)=%.4f MHz, df+=%.1f kHz df-=%.1f kHz, aprox f0*dC/(2C)=%.1f kHz\n', ...
  f0/1e6, fa/1e6, fb/1e6, (fa-f0)/1e3, (f0-fb)/1e3, f0*dC/(2*(C1+Cv))/1e3);
% Circuitos: valores de diseño de la lista de materiales
fprintf('Tanque AM: C para 1 MHz con 100 uH = %.1f pF\n', 1/((2*pi*1e6)^2*100e-6)*1e12);
fprintf('Antena FM lambda/4 a 100 MHz = %.1f cm\n', 3e8/100e6/4*100);
fprintf('L para 100 MHz con 25 pF = %.3f uH\n', 1/((2*pi*100e6)^2*25e-12)*1e6);
fprintf('=== Fin ===\n');
