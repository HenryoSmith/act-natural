#if DEBUG
import WebKit

/// Only in the build that is tried on the pretend iPhone: opens every sound, plays a round on a few maps, and writes down what happened.
enum SelfCheck {
    static func note(_ s: String) {
        let file = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("steps.txt")
        let old = (try? String(contentsOf: file, encoding: .utf8)) ?? ""
        try? (old + s + "\n").write(to: file, atomically: true, encoding: .utf8)
    }

    static func run(on web: WKWebView) {
        guard ProcessInfo.processInfo.environment["SELF_CHECK"] != nil else { return }
        note("web view loaded")
        let script = """
        const note = x => webkit.messageHandlers.phone.postMessage({ what: 'note', id: (performance.now() / 1000).toFixed(0) + 's ' + x }); note('page ready');
        addEventListener('error', e => note('error ' + e.message + ' ' + (e.filename || '') + ':' + e.lineno));
        const until = async (f, s) => { for (let i = 0; i < s * 10; i++) { try { if (f()) return true; } catch {} await new Promise(r => setTimeout(r, 100)); } return false; };
        const out = { ua: navigator.userAgent, size: innerWidth + 'x' + innerHeight, started: await until(() => window.game && !document.getElementById('boot'), 60) };
        note('started ' + out.started);
        if (!out.started) { out.errors = typeof errLog === 'undefined' ? [] : errLog.map(e => e.msg); return JSON.stringify(out); }
        const g = document.createElement('canvas').getContext('webgl'); out.webgl = !!g; out.inset = getComputedStyle(document.documentElement).getPropertyValue('--sat') || '';
        const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)'; document.body.append(probe); const cs = getComputedStyle(probe); out.safe = cs.paddingTop + ' ' + cs.paddingBottom; probe.remove();
        note('opening sounds'); const names = Object.keys(SND); names.forEach(n => want(n)); await until(() => names.every(n => !(n in packed) || packed[n]), 60);
        out.sounds = names.filter(n => packed[n]).length + '/' + names.length; out.short = names.filter(n => packed[n] && packed[n].duration < SND[n][0] - .01).slice(0, 5); out.longest = Math.max(...names.filter(n => packed[n]).map(n => packed[n].duration - SND[n][0] - (SND[n][1] ? 2 * SND_EDGE : 0)));
        note('sounds ' + out.sounds); out.lead = {}; for (const n of ['win', 'coin', 'bell', 'star', 'whoosh']) { const b = packed[n]; if (!b) continue; const d = b.getChannelData(0); let top = 0; for (const v of d) top = Math.max(top, Math.abs(v)); let i = 0; while (i < d.length && Math.abs(d[i]) < top * .05) i++; out.lead[n] = Math.round(i / b.sampleRate * 1000); }
        out.storage = (() => { try { localStorage.setItem('zz', '1'); const ok = localStorage.getItem('zz') === '1'; localStorage.removeItem('zz'); return ok; } catch { return false; } })();
        out.buyable = canShop(); out.tools = !!document.getElementById('testing');
        try { const r = await fetch(LB.url + 'leaderboard_v2', { method: 'POST', headers: { apikey: LB.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_planet: 1, p_player: lbId() }) }); out.online = r.status; } catch (e) { out.online = String(e); }
        store.set('an-tut', '1'); out.maps = {}; out.broken = [];
        const maps = Object.keys(PlanetSim.PLANETS).map(Number);
        for (const p of maps) {
          try {
            start(p); const ok = await until(() => mode === 'play', 45); let n = 0; const t0 = performance.now(), count = () => { n++; if (performance.now() - t0 < 2500) requestAnimationFrame(count); }; requestAnimationFrame(count); game.steer([0, 1]); await new Promise(r => setTimeout(r, 2700));
            await until(() => tuneOn, 8); (out.music ||= {})[p] = tuneOn ? tuneOn.song + '-' + tuneOn.st : 'silent'; out.maps[p] = ok ? Math.round(n / 2.5) : mode; note('map ' + p + ' ' + (ok ? out.maps[p] + ' frames a second' : 'stuck in ' + mode)); if (!ok) out.broken.push(p); if (p === 2) await new Promise(r => setTimeout(r, 6000));
          } catch (e) { out.broken.push(p); note('FAILED map ' + p + ': ' + e.message + ' ' + e.stack); }
        }
        note('done'); out.errors = errLog.map(e => e.msg); return JSON.stringify(out);
        """
        web.callAsyncJavaScript(script, arguments: [:], in: nil, in: .page) { r in
            let text: String
            switch r { case .success(let v): text = v as? String ?? "nothing came back"; case .failure(let e): text = "FAILED \(e)" }
            let file = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("check.json")
            try? text.write(to: file, atomically: true, encoding: .utf8)
        }
    }
}
#endif
