% verif_autoeval_cap5.m
% Verificación de las respuestas numéricas de la autoevaluación del cap. 5
% (preguntas 11 a 60). Ejecutar: matlab -batch verif_autoeval_cap5
c = 3e8;                                   % velocidad de la luz [m/s]
fprintf('P11 lambda 2,4 GHz        = %.4f m\n', c/2.4e9);
fprintf('P12 dipolo lambda/2 100MHz = %.3f m\n', c/100e6/2);
fprintf('P15 f de 1550 nm          = %.2f THz\n', c/1550e-9/1e12);
fprintf('P17 Cat 6, 50 m           = %.2f dB\n', 19.8*50/100);
fprintf('P18 ruido diferencial     = %.2f V\n', (1+0.5) - (-1+0.5) - 2*1);
fprintf('P20 RG-6, 30 m            = %.2f dB\n', 6.6*30/100);
fprintf('P22 ang. critico          = %.2f grados\n', asind(1.48/1.50));
fprintf('P23 ang. aceptacion AN=0,2 = %.2f grados\n', asind(0.2));
fprintf('P25 fibra 50 km           = %.2f dB\n', 0.22*50);
fprintf('P27 disp. modal 1 km      = %.2f ns\n', 1000*1.50/c*(1.50/1.485-1)*1e9);
fprintf('P29 retardo 100 km fibra  = %.3f ms\n', 100e3/(c/1.5)*1e3);
fprintf('P35 FSPL 1 km 2400 MHz    = %.2f dB\n', 32.44 + 20*log10(1) + 20*log10(2400));
fprintf('P36 FSPL al duplicar f    = +%.2f dB\n', 20*log10(2));
fprintf('P38 Pr                    = %.1f dBm\n', 30 + 20 + 20 - 120);
fprintf('P39 margen                = %.1f dB\n', -70 - (-90));
fprintf('P43 G al duplicar D       = +%.2f dB\n', 10*log10(2^2));
fprintf('P44 ancho de haz          = %.3f grados\n', 70*(c/12e9)/1.2);
fprintf('P48 subida a GEO          = %.1f ms\n', 35786e3/c*1e3);
fprintf('P49 RTT LEO 550 km        = %.2f ms\n', 4*550e3/c*1e3);
fprintf('P50 FSPL GEO - LEO        = %.2f dB\n', 20*log10(35786/550));
fprintf('P58 canales FM            = %d\n', (108e6-88e6)/200e3);
