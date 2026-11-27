% verif_calc_cap1.m — Verifica las calculadoras «Resolver con otros datos» del Cap. 1
% con datos distintos a los del enunciado. Comparar con lo que muestra la web.
clc; fprintf('=== Calculadoras Cap. 1 con datos nuevos ===\n');
dBm = @(W) 10*log10(W/1e-3);
% 1.1
Pin = 0.5; G = 15 - 8.5 + 22; P = 10*log10(Pin) + G;
fprintf('1.1: Pin=%.2f dBm, GT=%.1f dB, Psal=%.2f dBm = %.1f mW\n', 10*log10(Pin), G, P, 10^(P/10));
% 1.2
V = 7*exp(1j*-150*pi/180) + 12*exp(1j*45*pi/180);
fprintf('1.2: VT=%.3f%+.3fj, |VT|=%.3f, ang=%.2f\n', real(V), imag(V), abs(V), angle(V)*180/pi);
% 1.5
Z = 75 - 30j; G5 = (Z-50)/(Z+50);
fprintf('1.5: |G|=%.4f ang=%.2f VSWR=%.3f RL=%.2f dB Pr=%.2f %%\n', abs(G5), angle(G5)*180/pi, (1+abs(G5))/(1-abs(G5)), -20*log10(abs(G5)), 100*abs(G5)^2);
% 1.8
A = 2; tau = 0.15; T = 0.7; d = tau/T; s = @(u) sin(pi*u)./(pi*u);
fprintf('1.8: d=%.4f f0=%.3f kHz DC=%.4f nulo=%.3f kHz arm.antes=%d A1=%.4f\n', d, 1/T, A*d, 1/tau, ceil(T/tau)-1, 2*A*d*abs(s(d)));
% 1.9
pc = 10^(20/10); pb = 10^(10/10); R = 75; Vc = sqrt(2*R*pc*1e-3); Vb = sqrt(2*R*pb*1e-3); m = 2*Vb/Vc;
fprintf('1.9: PT=%.3f mW = %.2f dBm, B=%.2f kHz, Vc=%.3f, Vbl=%.4f, m=%.3f, Vmax=%.3f, Vmin=%.3f\n', pc+2*pb, 10*log10(pc+2*pb), 6, Vc, Vb, m, Vc*(1+m), Vc*(1-m));
% 1.12
a = 0.8; t0 = 0.5;
fprintf('1.12: max=%.2f (%.2f dB) cada %.1f kHz, min=%.2f (%.2f dB) en %.1f kHz\n', 1+a, 20*log10(1+a), 1000/t0, 1-a, 20*log10(1-a), 500/t0);
% 1.13
fprintf('1.13: y = %s\n', mat2str(conv([2 1], [1 -1 0.5])));
% 1.14
Vb = 3; T = 0.4; RC = 0.7; yT = Vb*(1-exp(-T/RC)); y2 = yT*exp(-T/RC);
fprintf('1.14: y(T)=%.4f, y(2T)=%.4f (%.1f %%), fc=%.1f kHz\n', yT, y2, 100*y2/Vb, 1000/(2*pi*RC));
% 1.15
sigma = 1e-3; R = 75; k = 2.5; P = sigma^2/R; p = erfc(k/sqrt(2));
fprintf('1.15: P=%.4g W = %.2f dBm, k=%.3f, p=%.4f = %.2f %%\n', P, dBm(P), k, p, 100*p);
