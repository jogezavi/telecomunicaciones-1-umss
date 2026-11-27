% verif_cap1b.m — Verificación de los ejercicios 1.7 a 1.15 y propuestos 6 a 9
% Correspondencia con el sitio: 1.7->Ej.1.4, 1.8->1.5, 1.9->1.6, 1.10->1.11, 1.11->1.12, 1.12->1.13, 1.13->1.14, 1.14->1.9, 1.15->1.10
clc; fprintf('=== Verificación Capítulo 1 (parte B) ===\n');
dBm = @(PW) 10*log10(PW/1e-3);

% 1.7 I/Q
I = 3; Q = 4; fprintf('1.7: A=%.3f, fase=%.2f grados\n', abs(I+1j*Q), rad2deg(atan2(Q,I)));
t = linspace(0,1e-3,1000); w = 2*pi*1e3;
err = max(abs(I*cos(w*t) - Q*sin(w*t) - 5*cos(w*t + atan2(Q,I))));
fprintf('     error identidad = %.2e\n', err);

% 1.8 Coeficiente de reflexión
Z = 50 + 25j; Z0 = 50; G = (Z - Z0)/(Z + Z0);
fprintf('1.8: |G|=%.4f, ang=%.2f, VSWR=%.3f, RL=%.2f dB, Prefl=%.2f %%\n', abs(G), rad2deg(angle(G)), (1+abs(G))/(1-abs(G)), -20*log10(abs(G)), 100*abs(G)^2);

% 1.9 Filtro RC en fc
H = 1/(1 + 1j); Vo = 2*H;
fprintf('1.9: |H|=%.4f (%.2f dB), fase=%.1f, |Vo|=%.3f V\n', abs(H), 20*log10(abs(H)), rad2deg(angle(H)), abs(Vo));

% 1.10 Delta: muestreo y potencia de un coseno
fprintf('1.10: cos(2*pi*1000*0.5e-3)=%.3f; P=%.3f W = %.2f dBm\n', cos(2*pi*1000*0.5e-3), 10^2/2/50, dBm(10^2/2/50));

% 1.11 Canal de dos trayectos
f = [0 250e3 500e3 750e3]; Hm = abs(1 + 0.5*exp(-1j*2*pi*f*2e-6));
fprintf('1.11: |H| en 0, 250k, 500k, 750k = %s; max %.2f dB, min %.2f dB\n', mat2str(Hm,4), 20*log10(1.5), 20*log10(0.5));

% 1.12 Convolución discreta (ISI)
fprintf('1.12: y = %s\n', mat2str(conv([1 -1 1], [1 0.5])));

% 1.13 Pulso por un RC (convolución continua numérica)
RC = 0.5e-6; T = 1e-6; dt = 1e-10; tt = 0:dt:3e-6;
x = double(tt < T); h = (1/RC)*exp(-tt/RC);
y = conv(x, h)*dt; y = y(1:length(tt));
[~, iT] = min(abs(tt - T)); [~, i2] = min(abs(tt - 2e-6));
fprintf('1.13: y(T)=%.4f (teoria %.4f), y(2us)=%.4f (teoria %.4f)\n', y(iT), 1-exp(-2), y(i2), (1-exp(-2))*exp(-2));

% 1.14 AM medida en el analizador
Vc = 1; m = 0.5; R = 50;
Pc = Vc^2/2/R; Pbl = (m*Vc/2)^2/2/R; Pt = Pc + 2*Pbl;
fprintf('1.14: Pc=%.2f dBm, Pbl=%.2f dBm, Pt=%.3f mW = %.2f dBm, m=%.2f\n', dBm(Pc), dBm(Pbl), Pt*1e3, dBm(Pt), (1.5-0.5)/(1.5+0.5));
fs = 10e6; N = 10000; tn = (0:N-1)/fs;                      % 1 ms: periodos enteros
xam = Vc*(1 + m*cos(2*pi*5e3*tn)).*cos(2*pi*1e6*tn);
fprintf('      Potencia en el tiempo mean(x^2)/R = %.3f mW (Parseval)\n', mean(xam.^2)/R*1e3);

% 1.15 Pulso de 1 us: energía en el lóbulo principal
tau = 1e-6; ff = linspace(-1/tau, 1/tau, 200001);
S = (tau*sinc_n(ff*tau)).^2; Elob = trapz(ff, S); Etot = tau;  % energía total = A^2*tau
fprintf('1.15: primer nulo=%.0f MHz, energía en lóbulo principal=%.2f %%; 10 Mb/s -> %.0f MHz\n', 1/tau/1e6, 100*Elob/Etot, 1/(0.1e-6)/1e6);

% Propuestos
fprintf('P6: %d\n', 3^2 + 1);
fprintf('P7: y = %s\n', mat2str(conv([2 1], [1 -1 0.5])));
Ptot = 10^(0/10) + 10^(-3/10) + 10^(-10/10); fprintf('P8: %.4f mW = %.2f dBm\n', Ptot, 10*log10(Ptot));
G2 = (75-30j-50)/(75-30j+50); fprintf('P9: |G|=%.4f, VSWR=%.3f\n', abs(G2), (1+abs(G2))/(1-abs(G2)));
fprintf('=== Fin ===\n');

function y = sinc_n(u)
  y = ones(size(u)); k = u ~= 0; y(k) = sin(pi*u(k))./(pi*u(k));
end
