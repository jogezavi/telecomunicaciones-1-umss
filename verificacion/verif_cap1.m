% verif_cap1.m — Verificación numérica de los ejercicios del Capítulo 1
% Correspondencia con el sitio: R1=Ej.1.1, R2=1.2, R3=1.3, R4=1.7, R5=1.8, R6=1.15
% Compatible con MATLAB y GNU Octave. Ejecutar: verif_cap1
clc;
fprintf('=== Verificación Capítulo 1 ===\n');

% --- R1: decibelios en cascada ---
Pin_mW = 2;
Pin_dBm = 10*log10(Pin_mW/1);
Gtot = 20 - 6 + 10;
Pout_dBm = Pin_dBm + Gtot;
Pout_mW = 10^(Pout_dBm/10);
fprintf('R1: Pin=%.2f dBm, Gtot=%d dB, Pout=%.2f dBm = %.1f mW\n', Pin_dBm, Gtot, Pout_dBm, Pout_mW);

% --- R2: suma de fasores ---
V1 = 10*exp(1j*deg2rad(30));
V2 = 5*exp(1j*deg2rad(-60));
Vt = V1 + V2;
fprintf('R2: V1=%.3f%+.3fj, V2=%.3f%+.3fj, Vt=%.3f%+.3fj -> |Vt|=%.3f V, ang=%.2f grados\n', ...
  real(V1), imag(V1), real(V2), imag(V2), real(Vt), imag(Vt), abs(Vt), rad2deg(angle(Vt)));

% --- R3: producto de cosenos (mezcla) ---
A1 = 4; f1 = 1e6; A2 = 2; f2 = 10e3;
fprintf('R3: componentes en %.0f kHz y %.0f kHz, amplitud %.1f V cada una\n', (f1+f2)/1e3, (f1-f2)/1e3, A1*A2/2);
fs = 50e6; t = (0:fs*1e-3-1)/fs;              % 1 ms de señal
x = A1*cos(2*pi*f1*t).*A2.*cos(2*pi*f2*t);
X = abs(fft(x))/length(x)*2; f = (0:length(x)-1)*fs/length(x);
[~, i1] = min(abs(f-990e3)); [~, i2] = min(abs(f-1010e3));
fprintf('    FFT: |X(990k)|=%.3f V, |X(1010k)|=%.3f V\n', X(i1), X(i2));

% --- R4: serie de Fourier onda cuadrada ±5 V ---
V = 5; n = [1 3 5];
bn = 4*V./(n*pi);
P1 = bn(1)^2/2; Ptot = V^2;
fprintf('R4: b1=%.3f V, b3=%.3f V, b5=%.3f V; P1=%.2f W, Ptot=%.0f W, P1/Ptot=%.2f %%\n', bn, P1, Ptot, 100*P1/Ptot);

% --- R5: tren de pulsos rectangulares ---
A = 1; tau = 0.1e-3; T = 0.5e-3; d = tau/T; f0 = 1/T;
sincn = @(u) (u==0) + (u~=0).*sin(pi*u)./(pi*u + (u==0));
C0 = A*d;
a1 = 2*A*d*abs(sincn(1*d));
fprintf('R5: d=%.1f, f0=%.0f kHz, DC=%.2f V, primer nulo=%.0f kHz, armónico 1=%.4f V\n', d, f0/1e3, C0, 1/tau/1e3, a1);
for k = 1:5, fprintf('    n=%d f=%.0f kHz amplitud=%.4f V\n', k, k*f0/1e3, 2*A*d*abs(sincn(k*d))); end

% --- R6: ruido gaussiano ---
sigma = 2e-3; R = 50;
P = sigma^2/R; PdBm = 10*log10(P/1e-3);
p3 = erfc(3/sqrt(2));
fprintf('R6: P=%.3g W = %.2f dBm; P(|v|>3sigma)=%.4f = %.2f %%\n', P, PdBm, p3, 100*p3);

% --- Ejercicios propuestos ---
fprintf('P1: 0.5 W = %.2f dBm\n', 10*log10(0.5/1e-3));
p2 = 10 - 3 - 7 + 15; fprintf('P2: %d dBm = %.2f mW\n', p2, 10^(p2/10));
fprintf('P3: b1=%.2f V, b3=%.3f V, b5=%.3f V\n', 4*10./([1 3 5]*pi));
fprintf('P4: %d kHz y %d kHz, %.1f V cada una\n', 1455+455, 1455-455, 2*3/2);
fprintf('P5: P=%.4g W = %.2f dBm\n', 1e-6/75, 10*log10(1e-6/75/1e-3));
fprintf('=== Fin ===\n');
