import * as http from 'http';

// 7457: 임의로 고른 포트. README에서 설명. 점유 시 사용자가 .env 등으로 바꿀 수 있게 환경변수도 봄.
export const HOOK_PORT = Number(process.env.MOHAJI_PORT) || 17428;

interface Handlers {
  onShow: () => void;
  onHide: () => void;
  onToggle: () => void;
}

export function startHookServer(handlers: Handlers): http.Server {
  const server = http.createServer((req, res) => {
    // 로컬에서만 받기 — 외부에서 접근 못 하도록
    const remoteAddr = req.socket.remoteAddress || '';
    const isLocal =
      remoteAddr === '127.0.0.1' ||
      remoteAddr === '::1' ||
      remoteAddr === '::ffff:127.0.0.1';

    if (!isLocal) {
      res.statusCode = 403;
      res.end('forbidden');
      return;
    }

    res.setHeader('Content-Type', 'application/json');

    const url = req.url || '/';
    if (url.startsWith('/show')) {
      handlers.onShow();
      res.end(JSON.stringify({ ok: true, action: 'show' }));
    } else if (url.startsWith('/hide')) {
      handlers.onHide();
      res.end(JSON.stringify({ ok: true, action: 'hide' }));
    } else if (url.startsWith('/toggle')) {
      handlers.onToggle();
      res.end(JSON.stringify({ ok: true, action: 'toggle' }));
    } else if (url.startsWith('/health')) {
      res.end(JSON.stringify({ ok: true, port: HOOK_PORT }));
    } else {
      res.statusCode = 404;
      res.end(JSON.stringify({ ok: false, error: 'unknown endpoint' }));
    }
  });

  server.listen(HOOK_PORT, '127.0.0.1', () => {
    // 콘솔에만 — 사용자에겐 트레이 메뉴로 노출
    console.log(`[MOHAJI] hook server on http://127.0.0.1:${HOOK_PORT}`);
  });

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[MOHAJI] port ${HOOK_PORT} already in use. Set MOHAJI_PORT env to a different one.`);
    } else {
      console.error('[MOHAJI] hook server error:', err);
    }
  });

  return server;
}
