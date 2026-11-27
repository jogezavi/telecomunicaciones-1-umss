% verif_cap3.m — Verificación numérica de los ejercicios del Capítulo 3 (Ruido)
clc; fprintf('=== Verificación Capítulo 3 ===\n');
k = 1.380649e-23; q = 1.602176634e-19; T0 = 290;
dBm = @(W) 10*log10(W/1e-3); dB = @(x) 10*log10(x); lin = @(d) 10.^(d/10);

fprintf('kT0 = %.4g W/Hz = %.3f dBm/Hz\n', k*T0, dBm(k*T0));
% 3.1
B = 10e3; R = 50; Pn = k*T0*B; Vn = sqrt(4*k*T0*B*R);
fprintf('3.1: Pn=%.4g W = %.2f dBm; Vn=%.4g V\n', Pn, dBm(Pn), Vn);
% 3.2
fprintf('3.2: Vn=%.4g V\n', sqrt(4*k*300*1e6*20e3));
% 3.3
fprintf('3.3: In=%.4g A\n', sqrt(2*q*1e-3*1e6));
% 3.4
N = dBm(k*T0*200e3); fprintf('3.4: N=%.2f dBm, S/N=%.2f dB = %.1f\n', N, -100 - N, lin(-100 - N));
% 3.5
fprintf('3.5: reducción=%.2f dB\n', dB(200e3/10e3));
% 3.6
F = lin(40 - 36.5); fprintf('3.6: NF=%.1f dB F=%.4f Te=%.1f K\n', 40-36.5, F, T0*(F-1));
% 3.7
F7 = 1 + 50/T0; fprintf('3.7: F=%.4f NF=%.3f dB\n', F7, dB(F7));
% 3.8 Friis
G = lin([20 -6 30]); Fs = lin([1 7 10]);
Ft = Fs(1) + (Fs(2)-1)/G(1) + (Fs(3)-1)/(G(1)*G(2));
Fm = Fs(2) + (Fs(1)-1)/G(2) + (Fs(3)-1)/(G(2)*G(1));
fprintf('3.8: F=%.4f NF=%.3f dB; contribuciones %.4f %.5f %.5f; sin LNA primero F=%.4f NF=%.3f dB\n', Ft, dB(Ft), Fs(1), (Fs(2)-1)/G(1), (Fs(3)-1)/(G(1)*G(2)), Fm, dB(Fm));
% 3.9
Te = 35 + 600/1000 + 1500/(1000*100); fprintf('3.9: Te=%.3f K, Tsys=%.3f K, NF=%.3f dB\n', Te, Te + 50, dB(1 + Te/T0));
% 3.10
Smin = dBm(k*T0) + dB(200e3) + 8 + 12; P = lin(Smin)*1e-3;
fprintf('3.10: Smin=%.2f dBm, Vrms(50)=%.4g V\n', Smin, sqrt(P*50));
% Propuestos
fprintf('P1: %.2f dBm\n', dBm(k*T0*1e6));
fprintf('P2: %.4g V\n', sqrt(4*k*300*1e4*1e4));
fprintf('P3: Te=%.1f K\n', T0*(lin(6)-1));
F2 = lin(3) + (lin(10)-1)/lin(10); fprintf('P4: F=%.4f NF=%.2f dB\n', F2, dB(F2));
fprintf('P5: SNRout=%d dB\n', 30-4);
fprintf('P6: Smin=%.2f dBm\n', dBm(k*T0) + dB(10e3) + 5 + 10);
fprintf('=== Fin ===\n');
