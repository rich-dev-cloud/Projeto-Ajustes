-- Usuário admin padrão
INSERT INTO usuarios (nome, email, senha_hash, role)
VALUES ('Administrador', 'admin@livraria.com', '$2b$12$iIy/74DMJYRr8n9TKllkguqSPqV9BxwU2hTxJiuUTk4pkeDpc8i5W', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Categorias básicas
INSERT INTO categorias (nome) VALUES
  ('Programação'),
  ('Banco de Dados'),
  ('Redes'),
  ('Inteligência Artificial'),
  ('Desenvolvimento Web')
ON CONFLICT (nome) DO NOTHING;

-- Alguns livros de exemplo
INSERT INTO livros (titulo, autor, descricao, preco, estoque, categoria_id, imagem_url)
VALUES
  ('JavaScript Moderno', 'João Silva', 'Guia prático de JavaScript moderno para web.', 79.90, 10,
    (SELECT id FROM categorias WHERE nome = 'Desenvolvimento Web'),
    'https://via.placeholder.com/200x300?text=JavaScript+Moderno'),
  ('Introdução a Banco de Dados', 'Maria Souza', 'Fundamentos de modelagem e SQL.', 89.90, 8,
    (SELECT id FROM categorias WHERE nome = 'Banco de Dados'),
    'https://via.placeholder.com/200x300?text=Banco+de+Dados'),
  ('Redes de Computadores', 'Carlos Pereira', 'Conceitos básicos de redes e protocolos.', 99.90, 5,
    (SELECT id FROM categorias WHERE nome = 'Redes'),
    'https://via.placeholder.com/200x300?text=Redes'),
  ('Machine Learning na Prática', 'Ana Lima', 'Aplicações práticas de aprendizado de máquina.', 129.90, 4,
    (SELECT id FROM categorias WHERE nome = 'Inteligência Artificial'),
    'https://via.placeholder.com/200x300?text=ML+na+Pratica');
