// frontend/src/components/MemberProfilePanel.jsx
import React, { useEffect, useState } from "react";
import {
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
} from "../services/memberService";

export function MemberProfilePanel() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setLoadingProfile(true);
        setProfileError("");
        const me = await getMyProfile();
        if (me) {
          setProfile({
            name: me.name || me.nome || "",
            email: me.email || "",
          });
        }
      } catch (err) {
        console.error("[MemberProfilePanel] Erro ao carregar perfil:", err);
        setProfileError("Não foi possível carregar seus dados de perfil.");
      } finally {
        setLoadingProfile(false);
      }
    }

    load();
  }, []);

  async function handleSaveProfile(e) {
    e.preventDefault();
    setProfileMessage("");
    setProfileError("");

    try {
      setSavingProfile(true);
      await updateMyProfile({ name: profile.name });
      setProfileMessage("Perfil atualizado com sucesso.");
    } catch (err) {
      console.error("[MemberProfilePanel] Erro ao salvar perfil:", err);
      const msg =
        err?.response?.data?.error ||
        "Não foi possível atualizar seu perfil. Tente novamente.";
      setProfileError(msg);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPasswordMessage("");
    setPasswordError("");

    if (!newPassword || !confirmPassword) {
      setPasswordError("Preencha a nova senha e a confirmação.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("A confirmação da senha não confere.");
      return;
    }

    try {
      setChangingPassword(true);
      await changeMyPassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setPasswordMessage("Senha alterada com sucesso.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error("[MemberProfilePanel] Erro ao alterar senha:", err);
      const msg =
        err?.response?.data?.error ||
        "Não foi possível alterar sua senha. Verifique a senha atual.";
      setPasswordError(msg);
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">Perfil e conta</h2>
        <p className="admin-card-subtitle">
          Atualize seus dados básicos e gerencie sua senha de acesso.
        </p>
      </div>

      {loadingProfile ? (
        <div className="admin-loading" style={{ marginTop: "0.75rem" }}>
          Carregando perfil...
        </div>
      ) : (
        <>
          {/* Formulário de dados básicos */}
          <form onSubmit={handleSaveProfile} style={{ marginTop: "0.75rem" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1.2fr 1fr",
                gap: "1rem",
                marginBottom: "0.75rem",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label className="admin-filter-label">Nome</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) =>
                    setProfile((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="admin-input"
                  placeholder="Seu nome"
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label className="admin-filter-label">E-mail</label>
                <input
                  type="email"
                  value={profile.email}
                  disabled
                  className="admin-input"
                  style={{ opacity: 0.8, cursor: "not-allowed" }}
                />
                <span
                  style={{
                    fontSize: "0.75rem",
                    color: "#6b7280",
                  }}
                >
                  O e-mail é usado como login e não pode ser alterado por aqui.
                </span>
              </div>
            </div>

            {profileError && (
              <div className="admin-alert-error" style={{ marginBottom: "0.5rem" }}>
                {profileError}
              </div>
            )}
            {profileMessage && (
              <div
                className="admin-alert-success"
                style={{ marginBottom: "0.5rem" }}
              >
                {profileMessage}
              </div>
            )}

            <button
              type="submit"
              className="admin-button-primary"
              disabled={savingProfile}
            >
              {savingProfile ? "Salvando..." : "Salvar alterações"}
            </button>
          </form>

          {/* Separador */}
          <hr
            style={{
              borderColor: "#111827",
              margin: "1.25rem 0 1rem",
            }}
          />

          {/* Formulário de senha */}
          <form onSubmit={handleChangePassword}>
            <h3
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                marginBottom: "0.5rem",
              }}
            >
              Alterar senha
            </h3>
            <p
              style={{
                fontSize: "0.8rem",
                color: "#9ca3af",
                marginBottom: "0.75rem",
              }}
            >
              Por segurança, pedimos sua senha atual antes de definir uma nova.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "1rem",
                marginBottom: "0.75rem",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label className="admin-filter-label">Senha atual</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="admin-input"
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label className="admin-filter-label">Nova senha</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="admin-input"
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label className="admin-filter-label">Confirmar nova senha</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="admin-input"
                />
              </div>
            </div>

            {passwordError && (
              <div className="admin-alert-error" style={{ marginBottom: "0.5rem" }}>
                {passwordError}
              </div>
            )}
            {passwordMessage && (
              <div
                className="admin-alert-success"
                style={{ marginBottom: "0.5rem" }}
              >
                {passwordMessage}
              </div>
            )}

            <button
              type="submit"
              className="admin-button-secondary"
              disabled={changingPassword}
            >
              {changingPassword ? "Alterando..." : "Alterar senha"}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
