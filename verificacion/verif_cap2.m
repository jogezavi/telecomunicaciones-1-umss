% verif_cap2.m — Verificación numérica de los ejercicios del Capítulo 2 (Conceptos)
clc; fprintf('=== Verificación Capítulo 2 ===\n');
dBm = @(W) 10*log10(W/1e-3);

% 2.1 Energía y potencia
A = 5; T = 2e-3; fprintf('2.1: E pulso = %.4f J; P seno 5 Vp en 1 ohm = %.2f W\n', A^2*T, A^2/2);

% 2.2 RMS de una suma, potencia y PAPR
V0 = 2; A1 = 3; A2 = 4; R = 50;
fs = 1e6; t = (0:999)/fs;                                   % 1 ms
x = V0 + A1*cos(2*pi*1e3*t) + A2*cos(2*pi*3e3*t);
Vrms_t = sqrt(V0^2 + A1^2/2 + A2^2/2); Vrms_n = sqrt(mean(x.^2));
P = Vrms_t^2/R; Vp = max(abs(x));
fprintf('2.2: Vrms teoria=%.4f, numerico=%.4f V; P=%.4f W = %.2f dBm; Vpico=%.2f; PAPR=%.3f = %.2f dB\n', ...
  Vrms_t, Vrms_n, P, dBm(P), Vp, Vp^2/Vrms_t^2, 10*log10(Vp^2/Vrms_t^2));
fprintf('     Factor de cresta: seno %.3f (%.2f dB), cuadrada 1 (0 dB), triangular %.3f (%.2f dB)\n', sqrt(2), 20*log10(sqrt(2)), sqrt(3), 20*log10(sqrt(3)));

% 2.3 Canales AM en la banda MF
fprintf('2.3: voz B=%.1f kHz; AM B=%d kHz; canales=%d\n', 3.4-0.3, 2*5, floor((1705-535)/10));

% 2.4 Ancho de banda de un pulso (fracción de energía)
tau = 1e-6; f = linspace(0, 50/tau, 200001); S = (tau*sincn(f*tau)).^2;
Ecum = 2*cumtrapz(f, S)/tau;                                % fracción de la energía total A^2*tau (A = 1)
B90 = f(find(Ecum >= 0.90, 1)); B99 = f(find(Ecum >= 0.99, 1)); Bnulo = 1/tau;
fprintf('2.4: Bnulo=%.3f MHz, B90=%.4f MHz, B99=%.4f MHz, energia hasta el nulo=%.2f %%\n', Bnulo/1e6, B90/1e6, B99/1e6, 100*Ecum(find(f >= Bnulo, 1)));

% 2.5 Onda cuadrada por un RC
V = 1; f0 = 1e3; fc = 1e3;
for n = [1 3 5]
  H = 1/(1 + 1j*n*f0/fc); b = 4*V/(n*pi);
  fprintf('2.5: n=%d b=%.4f |H|=%.4f salida=%.4f V fase=%.2f grados\n', n, b, abs(H), b*abs(H), angle(H)*180/pi);
end

% 2.6 THD
fprintf('2.6: THD=%.3f %% = %.2f dB\n', 100*sqrt(0.5^2+0.2^2)/10, 20*log10(sqrt(0.5^2+0.2^2)/10));

% 2.7 Intermodulación con y = a1 x + a2 x^2 + a3 x^3
a1 = 10; a2 = 1; a3 = -5; Ae = 0.1;
fund = a1*Ae + (9/4)*a3*Ae^3; im3 = (3/4)*abs(a3)*Ae^3; im2 = a2*Ae^2; h2 = a2*Ae^2/2;
fprintf('2.7: fund=%.5f V, IM3=%.5f V (%.2f dBc), IM2(f2-f1)=%.4f V (%.2f dBc), 2f1=%.4f V (%.2f dBc)\n', ...
  fund, im3, 20*log10(im3/fund), im2, 20*log10(im2/fund), h2, 20*log10(h2/fund));
fprintf('     productos: 2f1-f2=%.1f, 2f2-f1=%.1f, f2-f1=%.1f, f1+f2=%.1f MHz\n', 2*100-100.2, 2*100.2-100, 0.2, 200.2);
% Comprobación por FFT
fs = 200e3; N = 200; tn = (0:N-1)/fs;                       % 1 ms, f en kHz enteros
xx = Ae*cos(2*pi*10e3*tn) + Ae*cos(2*pi*11e3*tn); yy = a1*xx + a2*xx.^2 + a3*xx.^3;
Y = 2*abs(fft(yy))/N;
fprintf('     FFT (10/11 kHz): fund=%.5f, IM3(9 kHz)=%.5f, IM2(1 kHz)=%.4f\n', Y(11), Y(10), Y(2));

% 2.8 Superheterodino
fprintf('2.8: fOL=%d kHz, imagen=%d kHz\n', 1000+455, 1000+2*455);

% 2.9 Nyquist / Hartley
B = 4e3; M = 16; fprintf('2.9: Rs=%.0f baud, C=%.0f b/s\n', 2*B, 2*B*log2(M));

% 2.10 Shannon
B = 3100; snr = 10^(30/10); C = B*log2(1 + snr);
snr56 = 2^(56e3/B) - 1;
fprintf('2.10: C=%.1f b/s; para 56 kb/s: S/N=%.4g = %.2f dB\n', C, snr56, 10*log10(snr56));

% Propuestos
fprintf('P1: Vrms=%.4f V\n', sqrt(1^2 + 2^2/2));
fprintf('P2: THD=%.3f %%\n', 100*sqrt(0.3^2+0.1^2+0.05^2)/5);
fprintf('P3: 2f1-f2=%d, 2f2-f1=%d kHz\n', 2*900-910, 2*910-900);
fprintf('P4: C=%.2f Mb/s\n', 20e6*log2(1+10^(25/10))/1e6);
fprintf('P5: imagen=%.1f MHz\n', 98.1 + 2*10.7);
fprintf('P6: Rb=%.0f kb/s\n', 2*6e3*log2(64)/1e3);
fprintf('=== Fin ===\n');

function y = sincn(u)
  y = ones(size(u)); k = u ~= 0; y(k) = sin(pi*u(k))./(pi*u(k));
end
