# Portfólio Estudantil

Aplicação web desenvolvida para a criação, organização e apresentação de portfólios estudantis, permitindo que alunos registrem suas informações pessoais e documentem suas experiências, atividades e projetos desenvolvidos no SENAI.

## Sobre o Projeto

O Portfólio Estudantil é uma aplicação Full Stack que oferece um ambiente digital para que estudantes organizem e apresentem sua trajetória acadêmica e profissional.

A plataforma permite o gerenciamento de informações pessoais, o cadastro de projetos, a inclusão de descrições sobre atividades realizadas e o envio de arquivos relacionados aos trabalhos desenvolvidos.

Além disso, cada estudante possui uma página pública de portfólio, que pode ser acessada por outras pessoas por meio de um endereço específico.

## Funcionalidades

- **Cadastro de usuários:** criação de contas com nome, e-mail e senha.
- **Autenticação:** login e logout com gerenciamento de sessões.
- **Gerenciamento de perfil:** edição de informações pessoais, apresentação e reflexão anual.
- **Foto de perfil:** envio e atualização de imagem de perfil.
- **Gerenciamento de projetos:** criação, edição, visualização e exclusão de projetos SENAI.
- **Anexos:** envio, visualização e exclusão de arquivos relacionados aos projetos.
- **Portfólio público:** página individual para apresentação das informações e dos projetos cadastrados.
- **Pesquisa de estudantes:** busca de portfólios públicos pelo nome do estudante.

## Tecnologias Utilizadas

### Frontend
- React 19
- Vite
- React Router DOM
- CSS

### Backend
- Node.js
- Express 5
- SQLite
- better-sqlite3
- Multer
- Cookie Parser
- CORS

### Segurança
- Criptografia de senhas utilizando Scrypt.
- Armazenamento de tokens de sessão por meio de hashes SHA-256.
- Cookies HTTP-only para gerenciamento de sessões.
- Verificação de autenticação e propriedade dos projetos.
- Validação de arquivos enviados.

## Instalação e Execução

### Pré-requisitos

Antes de iniciar, certifique-se de possuir:

- Node.js instalado.
- npm instalado.
- Git instalado (opcional, para clonar o repositório).

### 1. Clonar o repositório

git clone URL_DO_REPOSITORIO

- Entre na pasta do projeto:

cd portfolio

### 2. Configurar o Backend

- Acesse a pasta do backend:

cd backend

- Instale as dependências:

npm install

- Inicie o servidor em modo de desenvolvimento:

npm run dev

O backend será iniciado na porta 3000 por padrão.

### 3. Configurar o Frontend

- Em outro terminal, acesse a pasta do frontend:

cd frontend

- Instale as dependências:

npm install

- Inicie o servidor de desenvolvimento:

npm run dev

O frontend estará disponível em:

http://localhost:5173

## Banco de Dados

A aplicação utiliza SQLite por meio da biblioteca better-sqlite3.

O banco de dados é inicializado automaticamente pelo backend, que cria as tabelas necessárias para armazenar:

- Usuários.
- Portfólios.
- Projetos SENAI.
- Arquivos anexados.
- Sessões de autenticação.

As relações entre as tabelas utilizam chaves estrangeiras e operações de exclusão em cascata para manter a integridade dos dados.

## Armazenamento de Arquivos

Os arquivos enviados pelos usuários são armazenados localmente na pasta `uploads/`, organizados conforme suas categorias.

São aceitos formatos específicos de imagens, vídeos, documentos e arquivos de código, respeitando os limites de tamanho definidos pela aplicação.

## Variáveis de Ambiente

O backend permite configurar algumas opções por meio de variáveis de ambiente:

| Variável | Descrição |
|---|---|
| `PORT` | Porta utilizada pelo servidor |
| `FRONTEND_URL` | Endereço de origem autorizado para requisições do frontend |
| `NODE_ENV` | Ambiente de execução da aplicação |

Em ambiente local, os valores padrão permitem executar o projeto sem configurações adicionais.

## Acesso à Aplicação

**Aplicação:** Em breve.

**Repositório:** https://github.com/Wah-Labs/wah-labs.github.io.git

## Desenvolvedor

Projeto desenvolvido como parte das atividades acadêmicas e técnicas do SENAI. Criado por Victor Veras Ventura (3ºD)

---

*Portfólio Estudantil — Organização, documentação e apresentação da trajetória de aprendizagem.*