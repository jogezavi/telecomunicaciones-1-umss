% verif_cap4.m — Verificación numérica de los ejercicios del Capítulo 4 (Modulaciones analógicas)
clc; fprintf('=== Verificación Capítulo 4 ===\n');
c = 3e8;
% 4.1 Tamaño de antena
fprintf('4.1: lambda/4 a 1 kHz = %.0f km; a 1 MHz = %.0f m; a 100 MHz = %.2f m\n', c/1e3/4/1e3, c/1e6/4, c/100e6/4);
% 4.2 AM
Vc = 10; Vm = 5; m = Vm/Vc; fprintf('4.2: m=%.2f, BL=%.2f V, Vmax=%.0f, Vmin=%.0f\n', m, m*Vc/2, Vc*(1+m), Vc*(1-m));
% 4.3 Potencias
Pc = 1000; m = 0.8; Pt = Pc*(1 + m^2/2); fprintf('4.3: Pt=%.0f W, Pbl=%.0f W, eta=%.2f %%\n', Pt, Pc*m^2/4, 100*m^2/(2+m^2));
% 4.4 m desde el osciloscopio
fprintf('4.4: m=%.2f, Vc=%.1f, Vm=%.1f\n', (18-2)/(18+2), (18+2)/2, (18-2)/2);
% 4.5 Corriente de antena
fprintf('4.5: m=%.4f\n', sqrt(2*((11.2/10)^2 - 1)));
% 4.6 Varios tonos
mt = sqrt(0.3^2 + 0.4^2); fprintf('4.6: mt=%.2f, Pt/Pc=%.4f\n', mt, 1 + mt^2/2);
% 4.7 Detector de envolvente
RCmax = sqrt(1 - 0.8^2)/(2*pi*5e3*0.8); fprintf('4.7: 1/fc=%.3f us, RCmax=%.3f us, Cmax(10k)=%.3f nF\n', 1/455e3*1e6, RCmax*1e6, RCmax/1e4*1e9);
% 4.8 DSB-SC y SSB
fprintf('4.8: AM=%.0f W, DSBSC=%.0f W (ahorro %.1f %%), SSB=%.0f W (ahorro %.1f %%)\n', 1320, 320, 100*(1-320/1320), 160, 100*(1-160/1320));
% 4.9 Superheterodino
fRF = 600; FI = 455; fOL = fRF + FI; fim = fRF + 2*FI; Q = 40; rho = fim/fRF - fRF/fim; A = sqrt(1 + (Q*rho)^2);
fprintf('4.9: fOL=%d, fim=%d kHz, rho=%.4f, IFRR=%.2f = %.2f dB\n', fOL, fim, rho, A, 20*log10(A));
% 4.10 FM
df = 5e3*2; fprintf('4.10: df=%.0f Hz, beta=%.1f, Carson=%.0f kHz\n', df, df/2e3, 2*(df + 2e3)/1e3);
% 4.11 Bessel beta = 1
J = besselj(0:4, 1); fprintf('4.11: J0..J4 = %s; suma J0^2 + 2*sum(Jn^2) (n=1..10) = %.6f\n', mat2str(J, 4), besselj(0,1)^2 + 2*sum(besselj(1:10,1).^2));
% 4.12 FM comercial
fprintf('4.12: beta=%.0f, Carson=%.0f kHz\n', 75/15, 2*(75+15));
% 4.13 PM
fprintf('4.13: beta=%.1f rad, df=%.0f kHz; con fm=6 kHz df=%.0f kHz\n', 2*1.5, 3*3, 3*6);
% 4.14 Preénfasis
tau = 75e-6; f1 = 1/(2*pi*tau); fprintf('4.14: fc=%.1f Hz, refuerzo en 15 kHz = %.2f dB\n', f1, 10*log10(1 + (15e3/f1)^2));
% Propuestos
fprintf('P1: %.2f W\n', 50*(1+0.25/2));
fprintf('P2: m=%.2f\n', (12-4)/(12+4));
fprintf('P3: %.0f W\n', 500*1/4);
fprintf('P4: beta=%d Carson=%d kHz\n', 25/5, 2*(25+5));
fprintf('P5: imagen=%d kHz\n', 1200 + 2*455);
fprintf('P6: J0(2.405)=%.5f\n', besselj(0, 2.405));
fprintf('=== Fin ===\n');
