
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import multer from 'multer';

import usersRouter from './routes/users.js';
import authRouter from './routes/auth.js';
import portfoliosRouter from './routes/portfolios.js';
import senaiRouter from './routes/senai.js';
import sesiRoutes from './routes/sesi.js';

import './config/initDatabase.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.use('/api/users', usersRouter);
app.use('/api/auth', authRouter);
app.use('/api/portfolio', portfoliosRouter);
app.use('/api/senai', senaiRouter);
app.use('/api/sesi', sesiRoutes);

app.get('/', (req, res) => {
    res.send('Servidor do portfólio está ligado.');
});

app.use((error, req, res, next) => {
    console.error(error);

    if (res.headersSent) {
        return next(error);
    }

    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({
                message: 'O arquivo ultrapassa o tamanho permitido.'
            });
        }

        if (error.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                message: 'Quantidade de arquivos não permitida.'
            });
        }

        return res.status(400).json({
            message: 'Erro ao enviar arquivo.'
        });
    }

    if (
        error.message === 'Tipo de arquivo não permitido.' ||
        error.message === 'Formato de arquivo inválido.' ||
        error.message === 'Envie apenas arquivos de imagem.'
    ) {
        return res.status(400).json({
            message: error.message
        });
    }

    return res.status(500).json({
        message: 'Erro interno do servidor.'
    });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
