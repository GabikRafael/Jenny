import json
from pathlib import Path

files = {
    'Jenny Colette Version RP/animations/Jenny.animation.json': ['animation.jenny.idle', 'animation.jenny.walk'],
    'Jenny Colette Version RP/animations/ellie.animation.json': ['animation.ellie.idle', 'animation.ellie.walk'],
    'Jenny Colette Version RP/animations/bia.animation.json': ['animation.bia.idle', 'animation.bia.walk'],
}


def parse_time(k):
    return float(k)


def format_time(t):
    if abs(t - round(t)) < 1e-8:
        return f"{int(round(t))}.0"
    return f"{t:.5f}".rstrip('0').rstrip('.')


def ease(t):
    return 3*t*t - 2*t*t*t


def interp(a, b, t):
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return a + (b - a) * t
    if isinstance(a, list) and isinstance(b, list) and len(a) == len(b):
        return [interp(a[i], b[i], t) for i in range(len(a))]
    return a


def process_channel(channel):
    if isinstance(channel, dict):
        times = sorted(channel.keys(), key=parse_time)
        if len(times) < 2:
            return channel
        new_channel = {}
        for i, t0 in enumerate(times):
            v0 = channel[t0]
            new_channel[t0] = v0
            if i + 1 < len(times):
                t1 = times[i + 1]
                v1 = channel[t1]
                t0f = parse_time(t0)
                t1f = parse_time(t1)
                dt = t1f - t0f
                if dt >= 0.2:
                    for frac in (1/3, 2/3):
                        tm = t0f + dt * frac
                        key = format_time(tm)
                        if key not in channel and key not in new_channel:
                            eased = ease(frac)
                            new_channel[key] = interp(v0, v1, eased)
        return dict(sorted(new_channel.items(), key=lambda item: parse_time(item[0])))
    return channel


def process_animation(anim):
    if 'bones' not in anim:
        return anim
    for bone, data in anim['bones'].items():
        for channel_name in ('rotation', 'position'):
            if channel_name in data and isinstance(data[channel_name], dict):
                data[channel_name] = process_channel(data[channel_name])
    return anim

for relpath, anim_names in files.items():
    path = Path('/workspaces/Jenny') / relpath
    if not path.exists():
        print('Missing', path)
        continue
    with path.open('r', encoding='utf-8') as f:
        data = json.load(f)
    changed = False
    for name in anim_names:
        if name in data.get('animations', {}):
            original = json.dumps(data['animations'][name], sort_keys=True)
            data['animations'][name] = process_animation(data['animations'][name])
            if json.dumps(data['animations'][name], sort_keys=True) != original:
                changed = True
    if changed:
        with path.open('w', encoding='utf-8') as f:
            json.dump(data, f, indent=1, ensure_ascii=False)
            f.write('\n')
        print('Updated', path)
