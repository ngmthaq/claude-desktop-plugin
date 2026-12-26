"""Tổng hợp hiệu ứng âm thanh gốc (không dùng mẫu có sẵn).
Chạy: python3 make_sfx.py [thư_mục_ra]   Cần: numpy, scipy"""
import os, sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, stft, istft
from scipy.io import wavfile
SR = 48000
OUT = sys.argv[1] if len(sys.argv) > 1 else "."
rng = np.random.default_rng(7)
T = lambda d: np.arange(int(d*SR))/SR
noise = lambda d: rng.standard_normal(int(d*SR))
def band(x, lo, hi, o=2):
    if lo <= 0: s = butter(o, hi, "low", fs=SR, output="sos")
    elif hi >= SR/2: s = butter(o, lo, "high", fs=SR, output="sos")
    else: s = butter(o, [lo, hi], "band", fs=SR, output="sos")
    return sosfilt(s, x)
def norm(x, p=0.9): return x/(np.max(np.abs(x))+1e-9)*p
def env(d, pts):
    t = T(d); return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])
def sweep_noise(d, fpts, octs=0.7):
    """Nhiễu có tần số trung tâm trượt theo thời gian."""
    f, t, Z = stft(noise(d), SR, nperseg=1024)
    fc = np.exp(np.interp(t, [p[0] for p in fpts], [np.log(p[1]) for p in fpts]))
    g = np.exp(-0.5*((np.log2(np.maximum(f, 20))[:, None]-np.log2(fc)[None])/octs)**2)
    x = istft(Z*g, SR, nperseg=1024)[1]
    n = int(d*SR); return np.pad(x, (0, max(0, n-len(x))))[:n]
def verb(x, sec=1.6, wet=0.3, lo=150, hi=5000):
    t = T(sec); out = []
    for _ in range(2):
        ir = band(rng.standard_normal(len(t))*np.exp(-5*t/sec), lo, hi)
        ir /= np.sqrt(np.sum(ir**2))
        w = fftconvolve(x, ir); d = np.pad(x, (0, len(w)-len(x)))
        out.append(d+wet*w)
    return np.stack(out, 1)
def grains(d, n, tau, f, dec, kind="tone", spread=1.0):
    x = np.zeros(int(d*SR))
    for s in np.minimum(rng.exponential(tau, n), d*0.85):
        fr = np.exp(rng.uniform(np.log(f[0]), np.log(f[1]))); de = rng.uniform(*dec)
        L = min(int(de*6*SR), len(x)-int(s*SR)); t = np.arange(L)/SR
        if kind == "tone": g = sum(np.sin(2*np.pi*fr*r*t+rng.uniform(0, 6))*np.exp(-t/de*r**.5)/r for r in (1, 1.52, 2.31) if fr*r < 20000)
        else: g = band(rng.standard_normal(L), fr*.6, min(fr*1.6, 20000))*np.exp(-t/de)*3
        g[:24] *= np.linspace(0, 1, 24) if L >= 24 else 1
        x[int(s*SR):int(s*SR)+L] += g*rng.uniform(.2, 1)*np.exp(-s/tau*.5*spread)
    return x
def boom(d, f0, f1, k, dec):
    t = T(d); ph = 2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*k))/SR
    return np.sin(ph)*np.exp(-t/dec)
def voice(d, f0pts, amp, formants, rough=.6, breath=.35, sub=True, drive=3):
    t = T(d); wob = band(noise(d), 0, 14); wob /= np.abs(wob).max()
    f0 = np.interp(t, [p[0] for p in f0pts], [p[1] for p in f0pts])*(1+.07*wob)
    ph = np.cumsum(f0)/SR; src = 2*(ph % 1)-1
    if sub: src = src+.8*(2*((ph/2) % 1)-1)
    flut = band(noise(d), 12, 38); flut /= np.abs(flut).max()
    src = src*(1-rough+rough*np.clip(.5+1.4*flut, 0, 1.5))+breath*noise(d)
    y = sum(g*band(src, c/w, c*w) for c, w, g in formants)
    y = np.tanh(drive*y/np.abs(y).max())
    return y*env(d, amp)
def air(d, peak, rise, lo, hi, low_mix, pan, seed):
    """Luồng khí dải rộng: nhiễu loạn + rát + hơi trầm, mạnh dần tới 'peak' rồi tắt nhanh."""
    r = np.random.default_rng(seed); n = int(d*SR); t = np.arange(n)/SR
    e = np.where(t < peak, np.exp(rise*(t/peak-1))-np.exp(-rise), np.exp(-(t-peak)/.035))
    e = np.clip(e, 0, 1)*np.minimum(t/.01, 1)
    ch = []
    for c in range(2):
        w = r.standard_normal(n)
        f = np.fft.rfftfreq(n, 1/SR); W = np.fft.rfft(w)
        # phổ dốc đều kiểu gió thật, không nhấn vào một cao độ nào
        dull = np.fft.irfft(W*(np.maximum(f, 60)/1000)**-.6*(1/(1+(f/lo)**4)**.5), n)
        brite = np.fft.irfft(W*(np.maximum(f, 150)/1000)**-.8/(1+(f/hi)**4)**.5*(f > 120), n)
        k = np.clip(t/peak, 0, 1)**2                      # càng gần càng sáng
        x = (1-.5*k)*dull/dull.std()+.7*k*brite/brite.std()
        turb = band(r.standard_normal(n), 25, 140); turb = 1+.3*turb/turb.std()   # rách, rát
        low = band(r.standard_normal(n), 45, 220)
        ch.append((x*np.clip(turb, .1, 3)+low_mix*2*low/low.std())*e)
    p = np.interp(t, [0, peak, d], [pan[0], pan[1], pan[1]])
    return np.tanh(.25*np.stack([ch[0]*np.sqrt((1-p)/2), ch[1]*np.sqrt((1+p)/2)], 1)*1.4)
S = {}
def save(name, x, p=.9):
    if x.ndim == 1: x = np.stack([x, x], 1)
    n = min(len(x), 480); x = x.copy(); x[-n:] *= np.linspace(1, 0, n)[:, None]
    x = norm(x, p); S[name] = x
    wavfile.write(os.path.join(OUT, name+".wav"), SR, (x*32767).astype(np.int16))
def loop(x, f=1.0):
    n = int(f*SR); w = np.linspace(0, 1, n)[:, None]
    y = x[:-n].copy(); y[:n] = x[:n]*np.sqrt(w)+x[-n:]*np.sqrt(1-w); return y
def main():
    os.makedirs(OUT, exist_ok=True)
    # nền (lặp được)
    d = 13; a = []
    for _ in range(2):
        r = norm(band(noise(d), 25, 110))*(.7+.3*np.sin(2*np.pi*T(d)*3/12))
        bub = band(grains(d, 150, 1e9, (70, 260), (.03, .09)), 40, 700) if False else np.zeros(int(d*SR))
        for s in rng.uniform(0, d-.4, 110):
            L = int(.22*SR); t = np.arange(L)/SR; f = rng.uniform(70, 190)
            bub[int(s*SR):int(s*SR)+L] += np.sin(2*np.pi*(f*t+f*2.2*t*t))*np.exp(-t/.05)*np.minimum(t/.004, 1)*rng.uniform(.2, 1)
        a.append(r+.35*norm(bub)+.05*norm(band(noise(d), 1500, 6000)))
    S0 = loop(np.stack(a, 1))
    x = norm(S0, .5); S["amb_lava"] = x
    wavfile.write(os.path.join(OUT, "amb_lava.wav"), SR, (x*32767).astype(np.int16))
    w = [sweep_noise(d, [(i*1.0, rng.uniform(300, 800)) for i in range(14)], .5)*(.6+.4*np.sin(2*np.pi*T(d)*2/12+c)) for c in (0, 1)]
    x = norm(loop(np.stack(w, 1)), .5); S["amb_wind"] = x
    wavfile.write(os.path.join(OUT, "amb_wind.wav"), SR, (x*32767).astype(np.int16))
    big = [(95, 1.7, 1), (260, 1.5, .9), (620, 1.5, .45), (1500, 1.6, .15)]
    save("heavy_breath", verb(voice(1.6, [(0, 42), (.7, 50), (1.6, 36)], [(0, 0), (.4, .8), (.9, .6), (1.6, 0)], big, .7, .8), 1, .2))
    save("heavy_growl", verb(voice(1.3, [(0, 48), (.5, 60), (1.3, 40)], [(0, 0), (.12, 1), (.8, .7), (1.3, 0)], big, .8, .3), 1.2, .25))
    save("heavy_roar", verb(voice(2.6, [(0, 55), (.4, 98), (1.3, 88), (2.6, 42)], [(0, 0), (.15, .8), (.5, 1), (1.6, .8), (2.6, 0)],
         [(110, 1.7, 1), (340, 1.5, 1), (820, 1.5, .7), (2100, 1.6, .3)], .65, .4, drive=4), 2.4, .4))
    fox = [(900, 1.6, 1), (2100, 1.5, .8), (4200, 1.5, .35)]
    save("fast_growl", verb(voice(1.0, [(0, 130), (.5, 175), (1, 140)], [(0, 0), (.15, .9), (.7, .8), (1, 0)], fox, .75, .5), .8, .2))
    save("fast_shriek", verb(voice(.75, [(0, 420), (.12, 820), (.4, 700), (.75, 380)], [(0, 0), (.04, 1), (.4, .7), (.75, 0)], fox, .35, .45, False), 1.4, .35))
    # chuyển động
    save("dash", (lambda y: np.stack([y*env(.75, [(0, .3), (.75, 1)]), y*env(.75, [(0, 1), (.75, .3)])], 1))(
         norm(sweep_noise(.75, [(0, 350), (.5, 2600), (.75, 900)], .6)*env(.75, [(0, 0), (.45, 1), (.55, .8), (.75, 0)]))))
    save("swish", sweep_noise(.4, [(0, 700), (.2, 2200), (.4, 800)], .5)*env(.4, [(0, 0), (.18, 1), (.4, 0)]))
    save("heavy_swing", sweep_noise(.9, [(0, 120), (.6, 650), (.9, 200)], .7)*env(.9, [(0, 0), (.6, 1), (.9, 0)]))
    save("ice_trail", verb(grains(1.4, 130, .45, (2500, 9000), (.008, .05)), 1.4, .5, 1500, 12000), .7)
    # va chạm
    def hit(d, f0, f1, dec, bright):
        c = norm(band(noise(d), 60, bright)*np.exp(-T(d)/.05))
        r = norm(grains(d, 60, .12, (120, 1400), (.02, .09), "n"))
        return np.tanh(2.2*(1.1*boom(d, f0, f1, 22, dec)+.8*c+.6*r))
    save("impact_big", verb(hit(1.8, 190, 36, .42, 6000), 2.4, .3, 60, 4000), .97)
    save("slam", verb(hit(2.0, 150, 30, .55, 3000), 2.6, .35, 50, 3000), .97)
    save("shockwave", verb(boom(2, 70, 26, 5, .7)+.4*norm(sweep_noise(2, [(0, 900), (2, 90)], .8)*env(2, [(0, 0), (.05, 1), (2, 0)])), 2, .3, 40, 1500))
    save("land", verb(hit(.7, 120, 48, .12, 1800), .9, .2), .8)
    save("ice_shatter", verb(norm(grains(1.8, 220, .22, (1800, 9500), (.006, .06)))+.5*norm(band(noise(1.8), 3000, 12000)*np.exp(-T(1.8)/.04)), 1.6, .3, 1000, 12000))
    save("rock_debris", verb(grains(2.2, 120, .5, (150, 1900), (.012, .06), "n"), 1.6, .3))
    save("sparks", norm(grains(1.6, 260, .4, (3000, 11000), (.001, .006), "n"))+.12*norm(band(noise(1.6), 4000, 12000)*np.exp(-T(1.6)/.5)), .6)
    save("slide", band(noise(1.3), 120, 2200)*(.5+.5*np.abs(norm(band(noise(1.3), 15, 60), 1)))*env(1.3, [(0, 0), (.06, 1), (.6, .6), (1.3, 0)]), .8)
    # cho cảnh 02-04
    save("rock_rise", verb(.8*hit(1.1, 90, 40, .25, 1500)+.7*norm(band(noise(1.1), 70, 900)*env(1.1, [(0, .2), (.12, 1), (1.1, 0)]))
         +.4*norm(grains(1.1, 50, .3, (200, 1500), (.01, .05), "n")), 1.4, .25))
    save("lava_burst", verb(norm(sweep_noise(2.6, [(0, 200), (.4, 900), (2.6, 300)], 1.2)*env(2.6, [(0, 0), (.15, 1), (1.4, .8), (2.6, 0)]))+.7*norm(band(noise(2.6), 25, 120)*env(2.6, [(0, 0), (.1, 1), (2.6, 0)])), 1.6, .25))
    save("blizzard", np.stack([sweep_noise(4, [(i*.4, rng.uniform(900, 2800)) for i in range(11)], .35)*env(4, [(0, 0), (1, .8), (3, 1), (4, 0)]) for _ in "ab"], 1))
    t = T(2.5); f = 90*(2**(t*1.3)); ph = 2*np.pi*np.cumsum(f)/SR
    save("charge", verb((sum(np.sin(ph*k)/k for k in (1, 2.01, 3.02, 5.03))*(.6+.4*np.sin(2*np.pi*np.cumsum(6+8*t)/SR))+.3*norm(sweep_noise(2.5, [(0, 300), (2.5, 6000)], .5)))*(t/2.5)**1.5, 1.2, .3))
    save("steam_explosion", verb(hit(3.5, 130, 28, .7, 5000)+.7*norm(sweep_noise(3.5, [(0, 5000), (3.5, 1800)], .9)*env(3.5, [(0, .5), (.15, 1), (1.2, .5), (3.5, 0)])), 2.6, .3, 50, 6000), .97)
    save("steam_hiss", sweep_noise(3, [(0, 6000), (3, 3000)], .7)*env(3, [(0, 0), (.1, 1), (1, .5), (3, 0)]), .7)
    # --- Tiếng xé gió (bản 2): thay dash, swish, heavy_swing. Dải rộng, không có đỉnh cộng hưởng.
    # Dùng bộ sinh số riêng nên các tiếng khác giữ nguyên.
    save("dash", air(.56, .50, 2.4, 500, 2600, .8, (.75, -.35), 11))
    save("swish", air(.36, .17, 2.2, 600, 2800, .3, (.4, .1), 12), .8)
    save("heavy_swing", air(.85, .58, 3.0, 300, 1600, .9, (-.5, .1), 13))
    return S
if __name__ == "__main__":
    main(); print(len(S), "file")
