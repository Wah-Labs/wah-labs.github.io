import { Router } from 'express';
import db from '../config/database.js';
import authenticate from '../middleware/authenticate.js';
import upload from '../middleware/upload.js';
import path from 'path';
import fs from 'fs';

const router = Router();

const allowedCategories = [
    'Ciências da Natureza',
    'Ciências Humanas',
    'Linguagens',
    'Matemática'
];

const editableFields = [
    'categoria',
    'fundamentos_teoricos',
    'participacao_sala_aula',
    'projetos_trabalhos_desenvolvidos',
    'reflexao_critica',
    'conexoes_interdisciplinares',
    'aprendizados_escola_vida'
];

const verifyProjectOwnership = (req, res, next) => {
    const projectId = Number(req.params.id);

    if (!Number.isInteger(projectId) || projectId <= 0) {
        return res.status(400).json({
            message: 'ID de projeto inválido.'
        });
    }

    const project = db.prepare(`
        SELECT projetosSESI.id
        FROM projetosSESI
        JOIN portfolios
            ON portfolios.id = projetosSESI.portfolio_id
        WHERE projetosSESI.id = ?
        AND portfolios.user_id = ?
    `).get(projectId, req.user.id);

    if (!project) {
        return res.status(404).json({
            message: 'Projeto não encontrado.'
        });
    }

    next();
};

const getSafeFilePath = (filePath) => {
    const uploadsDirectory = path.resolve(process.cwd(), 'uploads');
    const absolutePath = path.resolve(process.cwd(), filePath);
    const relativePath = path.relative(
        uploadsDirectory,
        absolutePath
    );

    if (
        relativePath.startsWith('..') ||
        path.isAbsolute(relativePath)
    ) {
        return null;
    }

    return absolutePath;
};

// Listar projetos SESI do usuário
router.get('/', authenticate, (req, res) => {
    const portfolio = db.prepare(`
        SELECT id
        FROM portfolios
        WHERE user_id = ?
    `).get(req.user.id);

    if (!portfolio) {
        return res.status(404).json({
            message: 'Portfólio não encontrado.'
        });
    }

    const projects = db.prepare(`
        SELECT *
        FROM projetosSESI
        WHERE portfolio_id = ?
        ORDER BY categoria, created_at DESC
    `).all(portfolio.id);

    return res.json({ projects });
});

// Criar projeto SESI
router.post('/', authenticate, (req, res) => {
    const submittedFields = Object.keys(req.body);

    if (
        submittedFields.some(field =>
            !editableFields.includes(field)
        )
    ) {
        return res.status(400).json({
            message: 'Campo inválido.'
        });
    }

    if (!allowedCategories.includes(req.body.categoria)) {
        return res.status(400).json({
            message: 'Categoria inválida.'
        });
    }

    const textFields = editableFields.slice(1);

    if (
        !textFields.every(field =>
            req.body[field] === undefined ||
            typeof req.body[field] === 'string'
        )
    ) {
        return res.status(400).json({
            message: 'Os campos devem conter textos.'
        });
    }

    const portfolio = db.prepare(`
        SELECT id
        FROM portfolios
        WHERE user_id = ?
    `).get(req.user.id);

    if (!portfolio) {
        return res.status(404).json({
            message: 'Portfólio não encontrado.'
        });
    }

    const result = db.prepare(`
        INSERT INTO projetosSESI (
            portfolio_id,
            categoria,
            fundamentos_teoricos,
            participacao_sala_aula,
            projetos_trabalhos_desenvolvidos,
            reflexao_critica,
            conexoes_interdisciplinares,
            aprendizados_escola_vida
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
        portfolio.id,
        req.body.categoria,
        req.body.fundamentos_teoricos ?? null,
        req.body.participacao_sala_aula ?? null,
        req.body.projetos_trabalhos_desenvolvidos ?? null,
        req.body.reflexao_critica ?? null,
        req.body.conexoes_interdisciplinares ?? null,
        req.body.aprendizados_escola_vida ?? null
    );

    return res.status(201).json({
        message: 'Projeto SESI criado com sucesso!',
        projectId: result.lastInsertRowid
    });
});

// Atualizar projeto SESI
router.put('/:id', authenticate, (req, res) => {
    const projectId = Number(req.params.id);

    if (!Number.isInteger(projectId) || projectId <= 0) {
        return res.status(400).json({
            message: 'ID de projeto inválido.'
        });
    }

    const submittedFields = Object.keys(req.body);

    if (
        submittedFields.length !== editableFields.length ||
        !editableFields.every(field =>
            submittedFields.includes(field)
        )
    ) {
        return res.status(400).json({
            message: 'Envie todos os campos permitidos.'
        });
    }

    if (!allowedCategories.includes(req.body.categoria)) {
        return res.status(400).json({
            message: 'Categoria inválida.'
        });
    }

    const textFields = editableFields.slice(1);

    if (
        !textFields.every(field =>
            typeof req.body[field] === 'string'
        )
    ) {
        return res.status(400).json({
            message: 'Todos os campos devem conter textos.'
        });
    }

    const project = db.prepare(`
        SELECT projetosSESI.id
        FROM projetosSESI
        JOIN portfolios
            ON portfolios.id = projetosSESI.portfolio_id
        WHERE projetosSESI.id = ?
        AND portfolios.user_id = ?
    `).get(projectId, req.user.id);

    if (!project) {
        return res.status(404).json({
            message: 'Projeto não encontrado.'
        });
    }

    db.prepare(`
        UPDATE projetosSESI
        SET
            categoria = ?,
            fundamentos_teoricos = ?,
            participacao_sala_aula = ?,
            projetos_trabalhos_desenvolvidos = ?,
            reflexao_critica = ?,
            conexoes_interdisciplinares = ?,
            aprendizados_escola_vida = ?
        WHERE id = ?
    `).run(
        req.body.categoria,
        req.body.fundamentos_teoricos,
        req.body.participacao_sala_aula,
        req.body.projetos_trabalhos_desenvolvidos,
        req.body.reflexao_critica,
        req.body.conexoes_interdisciplinares,
        req.body.aprendizados_escola_vida,
        projectId
    );

    return res.status(200).json({
        message: 'Projeto SESI atualizado com sucesso!'
    });
});

// Enviar arquivo para um projeto SESI
router.post(
    '/:id/attachments',
    authenticate,
    verifyProjectOwnership,
    upload.single('arquivo'),
    (req, res) => {
        if (!req.file) {
            return res.status(400).json({
                message: 'Nenhum arquivo enviado.'
            });
        }

        const category = path.basename(req.file.destination);

        const filePath = path.relative(
            process.cwd(),
            req.file.path
        );

        const result = db.prepare(`
            INSERT INTO attachmentsSESI (
                projetosSESI_id,
                categoria,
                nome_original,
                nome_guardado,
                mime_type,
                file_size,
                file_path
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
            Number(req.params.id),
            category,
            req.file.originalname,
            req.file.filename,
            req.file.mimetype,
            req.file.size,
            filePath
        );

        return res.status(201).json({
            message: 'Arquivo enviado com sucesso!',
            attachmentId: result.lastInsertRowid
        });
    }
);

// Listar arquivos de um projeto SESI
router.get('/:id/attachments', (req, res) => {
    const projectId = Number(req.params.id);

    if (!Number.isInteger(projectId) || projectId <= 0) {
        return res.status(400).json({
            message: 'ID de projeto inválido.'
        });
    }

    const project = db.prepare(`
        SELECT id
        FROM projetosSESI
        WHERE id = ?
    `).get(projectId);

    if (!project) {
        return res.status(404).json({
            message: 'Projeto não encontrado.'
        });
    }

    const attachments = db.prepare(`
        SELECT
            id,
            categoria,
            nome_original,
            mime_type,
            file_size,
            uploaded_at
        FROM attachmentsSESI
        WHERE projetosSESI_id = ?
        ORDER BY uploaded_at DESC
    `).all(projectId);

    return res.json({
        attachments: attachments.map(file => ({
            id: file.id,
            nome: file.nome_original,
            categoria: file.categoria,
            tipo: file.mime_type,
            tamanho: file.file_size,
            enviadoEm: file.uploaded_at,
            url: `/api/sesi/${projectId}/attachments/${file.id}`
        }))
    });
});

// Acessar arquivo de um projeto SESI
router.get('/:id/attachments/:attachmentId', (req, res, next) => {
    const projectId = Number(req.params.id);
    const attachmentId = Number(req.params.attachmentId);

    if (
        !Number.isInteger(projectId) || projectId <= 0 ||
        !Number.isInteger(attachmentId) || attachmentId <= 0
    ) {
        return res.status(400).json({
            message: 'ID inválido.'
        });
    }

    const attachment = db.prepare(`
        SELECT *
        FROM attachmentsSESI
        WHERE id = ?
        AND projetosSESI_id = ?
    `).get(attachmentId, projectId);

    if (!attachment) {
        return res.status(404).json({
            message: 'Arquivo não encontrado.'
        });
    }

    const filePath = getSafeFilePath(attachment.file_path);

    if (!filePath) {
        return res.status(403).json({
            message: 'Acesso ao arquivo não permitido.'
        });
    }

    res.setHeader(
        'Content-Type',
        attachment.mime_type || 'application/octet-stream'
    );

    res.setHeader('X-Content-Type-Options', 'nosniff');

    res.setHeader(
        'Content-Disposition',
        attachment.categoria === 'images'
            ? 'inline'
            : 'attachment'
    );

    res.sendFile(filePath, (error) => {
        if (error) {
            if (error.code === 'ENOENT') {
                return res.status(404).json({
                    message: 'Arquivo não encontrado no servidor.'
                });
            }

            if (!res.headersSent) {
                return next(error);
            }
        }
    });
});

// Excluir arquivo de um projeto SESI
router.delete(
    '/:id/attachments/:attachmentId',
    authenticate,
    verifyProjectOwnership,
    async (req, res, next) => {
        const attachmentId = Number(req.params.attachmentId);

        if (!Number.isInteger(attachmentId) || attachmentId <= 0) {
            return res.status(400).json({
                message: 'ID de arquivo inválido.'
            });
        }

        const attachment = db.prepare(`
            SELECT *
            FROM attachmentsSESI
            WHERE id = ?
            AND projetosSESI_id = ?
        `).get(attachmentId, Number(req.params.id));

        if (!attachment) {
            return res.status(404).json({
                message: 'Arquivo não encontrado.'
            });
        }

        const filePath = getSafeFilePath(attachment.file_path);

        if (!filePath) {
            return res.status(403).json({
                message: 'Acesso ao arquivo não permitido.'
            });
        }

        try {
            await fs.promises.unlink(filePath);
        } catch (error) {
            if (error.code !== 'ENOENT') {
                return next(error);
            }
        }

        db.prepare(`
            DELETE FROM attachmentsSESI
            WHERE id = ?
        `).run(attachmentId);

        return res.json({
            message: 'Arquivo excluído com sucesso.'
        });
    }
);

// Excluir projeto SESI
router.delete('/:id', authenticate, async (req, res, next) => {
    const projectId = Number(req.params.id);

    if (!Number.isInteger(projectId) || projectId <= 0) {
        return res.status(400).json({
            message: 'ID de projeto inválido.'
        });
    }

    const project = db.prepare(`
        SELECT projetosSESI.id
        FROM projetosSESI
        JOIN portfolios
            ON portfolios.id = projetosSESI.portfolio_id
        WHERE projetosSESI.id = ?
        AND portfolios.user_id = ?
    `).get(projectId, req.user.id);

    if (!project) {
        return res.status(404).json({
            message: 'Projeto não encontrado.'
        });
    }

    const attachments = db.prepare(`
        SELECT file_path
        FROM attachmentsSESI
        WHERE projetosSESI_id = ?
    `).all(projectId);

    try {
        for (const attachment of attachments) {
            const filePath = getSafeFilePath(attachment.file_path);

            if (!filePath) {
                return res.status(403).json({
                    message: 'Acesso a um dos arquivos não permitido.'
                });
            }

            try {
                await fs.promises.unlink(filePath);
            } catch (error) {
                if (error.code !== 'ENOENT') {
                    throw error;
                }
            }
        }

        db.prepare(`
            DELETE FROM projetosSESI
            WHERE id = ?
        `).run(projectId);

        return res.status(200).json({
            message: 'Projeto SESI excluído com sucesso!'
        });

    } catch (error) {
        return next(error);
    }
});

export default router;