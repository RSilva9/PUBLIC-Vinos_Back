import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import staticPlugin from '@elysiajs/static';
import routes from './routes';
import jwt from '@elysiajs/jwt';
import { JWT_SECRET, PRODUCTION } from './config/config';
import { obtainOrCreateTicket } from './config/supabase';

const app = new Elysia()
    .use(cors({
        origin: PRODUCTION 
            ? [
                'https://runa-mpv.netlify.app',
                'http://srv1117339.hstgr.cloud',
                'https://srv1117339.hstgr.cloud'
            ]
            : [
                'http://localhost',
                'http://localhost:3000',
                'http://localhost:5173',
                'http://127.0.0.1'
            ],
        credentials: true
    }))
    .use(
        jwt({
            name: 'jwt',
            secret: JWT_SECRET!,
            cookie: {
                httpOnly: true,
                sameSite: 'lax',
                secure: false,
                path: '/'
            }
        })
    )
    .use(staticPlugin({
        assets: 'storage/facturasEmitidas',
        prefix: '/facturasEmitidas'
    }))
    .onError(({ code, error, set }) => {
        set.status = code === 'INTERNAL_SERVER_ERROR' ? 500 : 403;
        return { error: 'message' in error ? error.message : 'Error desconocido' };
    });

routes.forEach(r => app.use(r));

(async () => {
    try {
        console.log('🔐 Inicializando ticket de AFIP...');
        await obtainOrCreateTicket();
        console.log('✅ Ticket de AFIP listo');
    } catch (error) {
        console.error('❌ Error inicializando ticket de AFIP:', error);
    }
})();

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
    console.log(`🚀 Server up: http://localhost:${PORT}`);
    if (PRODUCTION) {
        console.log(`🌐 Production mode enabled`);
    }
});