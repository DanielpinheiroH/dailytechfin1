// backend/scripts/create_test_members.js
// Script para criar usuários de teste (membros) no banco SQLite

const bcrypt = require("bcryptjs"); // se no seu auth estiver usando 'bcrypt', troque aqui
const { db } = require("../db/db");

/**
 * Helper para rodar db.run como Promise
 */
function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

/**
 * Helper para buscar um usuário por e-mail
 */
function getUserByEmail(email) {
  return new Promise((resolve, reject) => {
    db.get(
      "SELECT * FROM users WHERE email = ?",
      [email],
      (err, row) => {
        if (err) return reject(err);
        resolve(row || null);
      }
    );
  });
}

/**
 * Cria um usuário member se ainda não existir
 */
async function createMemberIfNotExists(name, email, password) {
  const existing = await getUserByEmail(email);
  if (existing) {
    console.log(`⚠️  Já existe usuário com e-mail ${email}, pulando...`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  // Ajuste os nomes das colunas se na sua tabela estiver diferente
  const sql = `
    INSERT INTO users (name, email, password_hash, role, is_blocked)
    VALUES (?, ?, ?, 'member', 0)
  `;

  await runAsync(sql, [name, email, passwordHash]);
  console.log(`✅ Usuário criado: ${name} <${email}> (member)`);
}

async function main() {
  try {
    console.log("🚀 Criando membros de teste...");

    await createMemberIfNotExists(
      "Membro Teste 1",
      "membro1@dailytechfin.com",
      "senha123"
    );

    await createMemberIfNotExists(
      "Membro Teste 2",
      "membro2@dailytechfin.com",
      "senha123"
    );

    await createMemberIfNotExists(
      "Membro Teste 3",
      "membro3@dailytechfin.com",
      "senha123"
    );

    console.log("🎯 Finalizado.");
  } catch (err) {
    console.error("❌ Erro ao criar membros de teste:", err);
  } finally {
    db.close();
  }
}

main();
