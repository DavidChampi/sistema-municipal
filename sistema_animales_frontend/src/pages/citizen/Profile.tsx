import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  CreditCard,
  Edit,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  User,
  Venus,
  X,
} from 'lucide-react';

import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import type { User as AuthUser } from '../../types/auth';

type ProfileForm = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  sector: string;
  gender: '' | 'M' | 'F' | 'O';
  birth_date: string;
};

type PasswordForm = {
  current_password: string;
  password: string;
  password_confirmation: string;
};

type Status = 'idle' | 'saving' | 'success' | 'error';

type ProfileOwner = Partial<AuthUser> & {
  id: number;
};

type ApiError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};

const emptyProfile: ProfileForm = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  address: '',
  sector: '',
  gender: '',
  birth_date: '',
};

const emptyPassword: PasswordForm = {
  current_password: '',
  password: '',
  password_confirmation: '',
};

const fieldClass =
  'w-full rounded-xl border border-[#B7D6E3]/70 bg-white/90 px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm shadow-[#3484A5]/5 outline-none transition placeholder:text-slate-400 focus:border-[#3484A5]/55 focus:bg-white focus:ring-4 focus:ring-[#3484A5]/10 disabled:bg-gradient-to-r disabled:from-slate-100 disabled:to-[#EAF5FA]/70 disabled:text-slate-400 disabled:cursor-not-allowed';

const labelClass =
  'mb-2 flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-[#5B7290]';

function getErrorMessage(
  err: unknown,
  fallback: string
) {
  const apiError = err as ApiError;
  return apiError.response?.data?.message || fallback;
}

function userToForm(user: ProfileOwner): ProfileForm {
  return {
    first_name: user.first_name ?? '',
    last_name: user.last_name ?? '',
    email: user.email ?? '',
    phone: user.phone ?? '',
    address: user.address ?? '',
    sector: user.sector ?? '',
    gender: (user.gender as ProfileForm['gender']) ?? '',
    birth_date: user.birth_date
      ? user.birth_date.slice(0, 10)
      : '',
  };
}

function unwrapUser(data: unknown) {
  const payload = data as {
    data?: ProfileOwner;
  } & ProfileOwner;

  return payload.data || payload;
}

export default function CitizenProfile() {
  const { user, updateUser } = useAuth();
  const location = useLocation();
  const profileState = location.state as {
      viewUserId?: number;
      viewUser?: ProfileOwner;
    } | null
  const viewUserId = profileState?.viewUserId;
  const stateViewUser = profileState?.viewUser;

  const [form, setForm] =
    useState<ProfileForm>(emptyProfile);
  const [profileOwner, setProfileOwner] =
    useState<ProfileOwner | null>(null);
  const [profileLoading, setProfileLoading] =
    useState(false);
  const [editForm, setEditForm] =
    useState<ProfileForm>(emptyProfile);
  const [unlockPassword, setUnlockPassword] =
    useState('');
  const [showUnlock, setShowUnlock] = useState(false);
  const [showEditForm, setShowEditForm] =
    useState(false);
  const [showPassword, setShowPassword] =
    useState(false);
  const [status, setStatus] =
    useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [passwordForm, setPasswordForm] =
    useState<PasswordForm>(emptyPassword);
  const [passwordStatus, setPasswordStatus] =
    useState<Status>('idle');
  const [passwordMessage, setPasswordMessage] =
    useState('');

  useEffect(() => {
    if (!user) return;

    const targetUserId = viewUserId || user.id;

    if (targetUserId === user.id) {
      // Keep the profile form aligned with the authenticated user.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProfileOwner(user);
      setForm(userToForm(user));
      return;
    }

    if (stateViewUser?.id === targetUserId) {
      setProfileOwner(stateViewUser);
      setForm(userToForm(stateViewUser));
      return;
    }

    setProfileLoading(true);
    api
      .get(`/users/${targetUserId}`)
      .then((response) => {
        const selectedUser = unwrapUser(response.data);
        setProfileOwner(selectedUser);
        setForm(userToForm(selectedUser));
      })
      .catch(() => {
        if (stateViewUser?.id === targetUserId) {
          setProfileOwner(stateViewUser);
          setForm(userToForm(stateViewUser));
        }
      })
      .finally(() => setProfileLoading(false));
  }, [stateViewUser, user, viewUserId]);

  if (!user || profileLoading || !profileOwner) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3484A5]/10 text-[#3484A5]">
            <User size={22} />
          </div>
          <h1 className="text-lg font-black text-slate-800">
            Cargando perfil
          </h1>
          <p className="mt-2 text-sm font-medium text-slate-500">
            Estamos preparando tus datos personales.
          </p>
        </div>
      </div>
    );
  }

  const initials =
    `${form.first_name.charAt(0)}${form.last_name.charAt(0)}`.toUpperCase() ||
    '?';
  const isOwnProfile = profileOwner.id === user.id;

  const handleEditChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    if (name === 'phone') {
      setEditForm((current) => ({
        ...current,
        phone: value.replace(/\D/g, '').slice(0, 9),
      }));
      return;
    }

    setEditForm((current) => ({
      ...current,
      [name]: [
        'first_name',
        'last_name',
        'address',
        'sector',
      ].includes(name)
        ? value.toUpperCase()
        : value,
    }));
  };

  const unlockEditing = () => {
    setMessage('');

    if (!unlockPassword.trim()) {
      setStatus('error');
      setMessage(
        'Ingresa tu contraseña para habilitar la edición.'
      );
      return;
    }

    setStatus('idle');
    setShowUnlock(false);
    setEditForm(form);
    setShowEditForm(true);
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('saving');
    setMessage('');

    try {
      const response = await api.put(
        `/users/${user.id}`,
        {
          first_name: editForm.first_name,
          last_name: editForm.last_name,
          email: editForm.email,
          phone: editForm.phone || null,
          address: editForm.address || null,
          sector: editForm.sector || null,
          gender: editForm.gender || null,
          birth_date: editForm.birth_date || null,
          current_password: unlockPassword,
        }
      );

      const updatedUser = unwrapUser(response.data);
      updateUser(updatedUser as AuthUser);
      setForm(userToForm(updatedUser));
      setShowEditForm(false);
      setUnlockPassword('');
      setStatus('success');
      setMessage('Perfil actualizado correctamente.');
    } catch (err) {
      setStatus('error');
      setMessage(
        getErrorMessage(
          err,
          'Contraseña incorrecta o error al guardar los cambios.'
        )
      );
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      passwordForm.password !==
      passwordForm.password_confirmation
    ) {
      setPasswordStatus('error');
      setPasswordMessage(
        'Las contraseñas nuevas no coinciden.'
      );
      return;
    }

    if (passwordForm.password.length < 6) {
      setPasswordStatus('error');
      setPasswordMessage(
        'La nueva contraseña debe tener al menos 6 caracteres.'
      );
      return;
    }

    setPasswordStatus('saving');
    setPasswordMessage('');

    try {
      await api.put(`/users/${user.id}`, passwordForm);
      setPasswordStatus('success');
      setPasswordMessage(
        'Contraseña actualizada correctamente.'
      );
      setPasswordForm(emptyPassword);
    } catch (err) {
      setPasswordStatus('error');
      setPasswordMessage(
        getErrorMessage(
          err,
          'Contraseña actual incorrecta o error al actualizar.'
        )
      );
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_18%_12%,rgba(44,167,146,0.16),transparent_28%),radial-gradient(circle_at_82%_18%,rgba(92,166,197,0.22),transparent_30%),linear-gradient(135deg,#f8fbfd_0%,#eaf5fa_48%,#f5fbf9_100%)] px-4 py-6 sm:px-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 right-0 w-[30rem] h-[30rem] bg-[#3484A5]/16 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-8 w-96 h-96 bg-[#2CA792]/14 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-1/4 w-72 h-72 bg-[#F0C84F]/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl">
        <div className="mb-6 rounded-[32px] bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] p-6 shadow-2xl shadow-[#3484A5]/25 ring-1 ring-white/30 sm:p-8">
          <div className="flex items-center gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-white shadow-lg shadow-[#123647]/20 backdrop-blur-sm">
              <User size={30} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                {isOwnProfile ? 'Mi Perfil' : 'Perfil del Usuario'}
              </h1>
              <p className="mt-1 text-sm font-semibold text-white/80 sm:text-base">
                {isOwnProfile
                  ? 'Actualiza tus datos personales de registro en SIRACOM.'
                  : 'Informacion del ciudadano que realizo el reporte.'}
              </p>
            </div>
          </div>
        </div>

        <div className="relative mb-5 flex flex-col gap-4 overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-white/95 via-[#F8FCFD]/90 to-[#EAF5FA]/85 p-5 shadow-2xl shadow-[#3484A5]/10 ring-1 ring-[#B7D6E3]/30 sm:flex-row sm:items-center">
          <div className="absolute -right-12 -top-16 h-40 w-40 rounded-full bg-[#2CA792]/12 blur-3xl" />
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] text-2xl font-black text-white shadow-xl shadow-[#3484A5]/25 ring-1 ring-white/40">
            {initials}
          </div>
          <div className="relative min-w-0 flex-1">
            <h2 className="truncate text-lg font-black text-slate-900">
              {form.first_name} {form.last_name}
            </h2>
            <p className="truncate text-sm font-semibold text-slate-500">
              {profileOwner.email}
            </p>
            <span className="mt-2 inline-flex rounded-full border border-[#2CA792]/20 bg-[#2CA792]/10 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#2C7290]">
              Ciudadano
            </span>
          </div>
          {isOwnProfile && (
          <button
            type="button"
            onClick={() => {
              setShowPassword(true);
              setPasswordStatus('idle');
              setPasswordMessage('');
            }}
            className="relative inline-flex items-center justify-center gap-2 rounded-xl border border-[#B7D6E3]/70 bg-white/80 px-4 py-2.5 text-sm font-bold text-[#2C7290] shadow-sm shadow-[#3484A5]/5 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-lg hover:shadow-[#3484A5]/15"
          >
            <Lock size={16} />
            Cambiar Contraseña
          </button>
          )}
        </div>

        <div
          className="overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-white/95 via-[#F8FCFD]/90 to-[#EAF5FA]/80 shadow-2xl shadow-[#3484A5]/10 ring-1 ring-[#B7D6E3]/30"
        >
          <section className="border-b border-[#B7D6E3]/40 p-5 sm:p-6">
            <p className="mb-4 text-xs font-black uppercase tracking-wider text-[#3484A5]">
              Datos Personales
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Nombres" icon={User}>
                <input
                  name="first_name"
                  value={form.first_name}
                  readOnly
                  disabled
                  required
                  className={fieldClass}
                />
              </Field>
              <Field label="Apellidos" icon={User}>
                <input
                  name="last_name"
                  value={form.last_name}
                  readOnly
                  disabled
                  required
                  className={fieldClass}
                />
              </Field>
              <Field
                label="Fecha de Nacimiento"
                icon={Calendar}
              >
                <input
                  type="date"
                  name="birth_date"
                  value={form.birth_date}
                  readOnly
                  disabled
                  className={fieldClass}
                />
              </Field>
              <Field label="Género" icon={Venus}>
                <select
                  name="gender"
                  value={form.gender}
                  disabled
                  className={fieldClass}
                >
                  <option value="">Sin especificar</option>
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
                  <option value="O">Otro</option>
                </select>
              </Field>
            </div>
          </section>

          <section className="border-b border-[#B7D6E3]/40 p-5 sm:p-6">
            <p className="mb-4 text-xs font-black uppercase tracking-wider text-[#3484A5]">
              Contacto
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Correo Electrónico" icon={Mail}>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  readOnly
                  disabled
                  required
                  className={fieldClass}
                />
              </Field>
              <Field label="Celular" icon={Phone}>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  readOnly
                  disabled
                  placeholder="9 dígitos"
                  className={fieldClass}
                />
              </Field>
            </div>
          </section>

          <section className="p-5 sm:p-6">
            <p className="mb-4 text-xs font-black uppercase tracking-wider text-[#3484A5]">
              Ubicación
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Dirección" icon={MapPin}>
                <input
                  name="address"
                  value={form.address}
                  readOnly
                  disabled
                  className={fieldClass}
                />
              </Field>
              <Field
                label="Sector / Junta Vecinal"
                icon={CreditCard}
              >
                <input
                  name="sector"
                  value={form.sector}
                  readOnly
                  disabled
                  className={fieldClass}
                />
              </Field>
              <Field label="DNI" icon={CreditCard}>
                <input
                  value={profileOwner.identity_document ?? ''}
                  readOnly
                  disabled
                  className={fieldClass}
                />
                {isOwnProfile && (
                <p className="mt-2 text-xs font-medium text-slate-400">
                  Para cambiar tu DNI, contacta al
                  administrador.
                </p>
                )}
              </Field>
            </div>
          </section>

          {message && (
            <div
              className={`mx-5 mb-5 flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold sm:mx-6 ${
                status === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              }`}
            >
              {status === 'error' ? (
                <AlertCircle size={17} />
              ) : (
                <CheckCircle size={17} />
              )}
              {message}
            </div>
          )}

          {isOwnProfile && (
          <div className="flex flex-col justify-end gap-3 border-t border-slate-100 p-5 sm:flex-row sm:p-6">
            <button
              type="button"
              onClick={() => {
                setShowUnlock(true);
                setUnlockPassword('');
                setMessage('');
                setStatus('idle');
              }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] px-5 py-3 text-sm font-black text-white shadow-lg shadow-[#3484A5]/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#3484A5]/30"
            >
              <Edit size={16} />
              Editar Datos Personales
            </button>
          </div>
          )}
        </div>
      </div>

      {showUnlock && (
        <Overlay
          title="Verificación de Seguridad"
          onClose={() => setShowUnlock(false)}
        >
          <div className="space-y-4">
            <div className="rounded-2xl border border-amber-200/70 bg-gradient-to-br from-amber-50 via-white to-[#F0C84F]/12 px-4 py-3 text-sm font-bold text-amber-700 shadow-sm shadow-amber-200/30">
              Ingresa tu contraseña para habilitar la
              edición de tus datos.
            </div>
            <div>
              <label className={labelClass}>
                <Lock size={13} />
                Contraseña actual
              </label>
              <input
                type="password"
                value={unlockPassword}
                onChange={(e) =>
                  setUnlockPassword(e.target.value)
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    unlockEditing();
                  }
                }}
                className={fieldClass}
                autoFocus
                required
              />
            </div>
            {status === 'error' && message && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">
                {message}
              </div>
            )}
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowUnlock(false)}
                className="rounded-xl border border-[#B7D6E3]/70 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 shadow-sm shadow-[#3484A5]/5"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={unlockEditing}
                className="rounded-xl bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-[#3484A5]/20"
              >
                Habilitar edición
              </button>
            </div>
          </div>
        </Overlay>
      )}

      {showEditForm && (
        <Overlay
          title="Editar Datos Personales"
          onClose={() => {
            setShowEditForm(false);
            setUnlockPassword('');
            setEditForm(form);
          }}
        >
          <form
            onSubmit={saveProfile}
            className="space-y-5"
          >
            <div className="rounded-2xl border border-[#B7D6E3]/60 bg-gradient-to-r from-[#3484A5]/12 via-[#EAF5FA] to-[#2CA792]/10 px-4 py-3 text-sm font-bold text-[#2C7290] shadow-sm shadow-[#3484A5]/5">
              Modifica tus datos y confirma los cambios.
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Nombres" icon={User}>
                <input
                  name="first_name"
                  value={editForm.first_name}
                  onChange={handleEditChange}
                  required
                  className={fieldClass}
                />
              </Field>
              <Field label="Apellidos" icon={User}>
                <input
                  name="last_name"
                  value={editForm.last_name}
                  onChange={handleEditChange}
                  required
                  className={fieldClass}
                />
              </Field>
              <Field
                label="Fecha de Nacimiento"
                icon={Calendar}
              >
                <input
                  type="date"
                  name="birth_date"
                  value={editForm.birth_date}
                  onChange={handleEditChange}
                  className={fieldClass}
                />
              </Field>
              <Field label="Género" icon={Venus}>
                <select
                  name="gender"
                  value={editForm.gender}
                  onChange={handleEditChange}
                  className={fieldClass}
                >
                  <option value="">Sin especificar</option>
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
                  <option value="O">Otro</option>
                </select>
              </Field>
              <Field label="Correo Electrónico" icon={Mail}>
                <input
                  type="email"
                  name="email"
                  value={editForm.email}
                  onChange={handleEditChange}
                  required
                  className={fieldClass}
                />
              </Field>
              <Field label="Celular" icon={Phone}>
                <input
                  type="tel"
                  name="phone"
                  value={editForm.phone}
                  onChange={handleEditChange}
                  pattern="^9\d{8}$"
                  maxLength={9}
                  title="Debe empezar con 9 y tener 9 dígitos"
                  placeholder="9 dígitos"
                  className={fieldClass}
                />
              </Field>
              <Field label="Dirección" icon={MapPin}>
                <input
                  name="address"
                  value={editForm.address}
                  onChange={handleEditChange}
                  className={fieldClass}
                />
              </Field>
              <Field
                label="Sector / Junta Vecinal"
                icon={CreditCard}
              >
                <input
                  name="sector"
                  value={editForm.sector}
                  onChange={handleEditChange}
                  className={fieldClass}
                />
              </Field>
            </div>

            {status === 'error' && message && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">
                {message}
              </div>
            )}

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowEditForm(false);
                  setUnlockPassword('');
                  setEditForm(form);
                }}
                className="rounded-xl border border-[#B7D6E3]/70 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 shadow-sm shadow-[#3484A5]/5"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={status === 'saving'}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-[#3484A5]/20 disabled:opacity-50"
              >
                <Save size={16} />
                {status === 'saving'
                  ? 'Guardando...'
                  : 'Aceptar cambios'}
              </button>
            </div>
          </form>
        </Overlay>
      )}

      {showPassword && (
        <Overlay
          title="Cambiar Contraseña"
          onClose={() => setShowPassword(false)}
        >
          <form
            onSubmit={changePassword}
            className="space-y-4"
          >
            {passwordMessage && (
              <div
                className={`rounded-2xl border px-4 py-3 text-sm font-bold ${
                  passwordStatus === 'error'
                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                }`}
              >
                {passwordMessage}
              </div>
            )}
            <PasswordInput
              label="Contraseña actual"
              value={passwordForm.current_password}
              onChange={(value) =>
                setPasswordForm((current) => ({
                  ...current,
                  current_password: value,
                }))
              }
            />
            <PasswordInput
              label="Nueva contraseña"
              value={passwordForm.password}
              onChange={(value) =>
                setPasswordForm((current) => ({
                  ...current,
                  password: value,
                }))
              }
            />
            <PasswordInput
              label="Confirmar nueva contraseña"
              value={passwordForm.password_confirmation}
              onChange={(value) =>
                setPasswordForm((current) => ({
                  ...current,
                  password_confirmation: value,
                }))
              }
            />
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowPassword(false)}
                className="rounded-xl border border-[#B7D6E3]/70 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 shadow-sm shadow-[#3484A5]/5"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={passwordStatus === 'saving'}
                className="rounded-xl bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-[#3484A5]/20 disabled:opacity-50"
              >
                {passwordStatus === 'saving'
                  ? 'Actualizando...'
                  : 'Actualizar'}
              </button>
            </div>
          </form>
        </Overlay>
      )}
    </div>
  );
}

function Field({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className={labelClass}>
        <Icon size={13} />
        {label}
      </label>
      {children}
    </div>
  );
}

function Overlay({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA] shadow-2xl shadow-slate-900/25 ring-1 ring-[#B7D6E3]/30">
        <div className="flex items-center justify-between border-b border-[#B7D6E3]/50 bg-white/80 px-5 py-4 backdrop-blur">
          <h2 className="text-base font-black text-slate-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-[#EAF5FA] hover:text-[#3484A5]"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function PasswordInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className={labelClass}>
        <Lock size={13} />
        {label}
      </label>
      <input
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={fieldClass}
        required
        minLength={6}
      />
    </div>
  );
}
