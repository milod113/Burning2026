import InputError from '@/Components/InputError';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

const roleLabels = {
    chef_service: 'Chef de service',
    reanimateur: 'Reanimateur',
    chirurgien: 'Chirurgien',
    infirmier: 'Infirmier',
    secretaire: 'Secretaire',
    interne: 'Interne',
};

export default function Users({ users = [], roles = [] }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: roles[0] ?? 'interne',
        specialty: '',
        is_admin: false,
    });

    const submit = (event) => {
        event.preventDefault();

        post(route('admin.users.store'), {
            onSuccess: () => {
                reset('name', 'email', 'password', 'password_confirmation', 'specialty');
                setData('role', roles[0] ?? 'interne');
                setData('is_admin', false);
            },
        });
    };

    return (
        <AppLayout title="Administration Utilisateurs">
            <Head title="Administration Utilisateurs" />

            <section className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
                <article className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <h2 className="font-display text-xl font-bold">Utilisateurs existants</h2>
                    <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">
                        Gestion centralisee des comptes hospitaliers.
                    </p>

                    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-100 dark:bg-slate-800">
                                <tr>
                                    <th className="px-3 py-2 text-left">Nom</th>
                                    <th className="px-3 py-2 text-left">Email</th>
                                    <th className="px-3 py-2 text-left">Role</th>
                                    <th className="px-3 py-2 text-left">Admin</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => (
                                    <tr key={user.id} className="border-t border-slate-200 dark:border-slate-700">
                                        <td className="px-3 py-2 font-semibold">{user.name}</td>
                                        <td className="px-3 py-2">{user.email}</td>
                                        <td className="px-3 py-2">{roleLabels[user.role] ?? user.role}</td>
                                        <td className="px-3 py-2">
                                            {user.is_admin ? (
                                                <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700 dark:bg-red-500/20 dark:text-red-100">
                                                    Oui
                                                </span>
                                            ) : (
                                                <span className="text-slate-500 dark:text-slate-300">Non</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </article>

                <article className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <h2 className="font-display text-xl font-bold">Creer un utilisateur</h2>
                    <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">
                        L inscription publique est desactivee.
                    </p>

                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label className="mb-1 block text-sm font-semibold">Nom complet</label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(event) => setData('name', event.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                required
                            />
                            <InputError className="mt-1" message={errors.name} />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">Email</label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(event) => setData('email', event.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                required
                            />
                            <InputError className="mt-1" message={errors.email} />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">Role</label>
                            <select
                                value={data.role}
                                onChange={(event) => setData('role', event.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            >
                                {roles.map((role) => (
                                    <option key={role} value={role}>
                                        {roleLabels[role] ?? role}
                                    </option>
                                ))}
                            </select>
                            <InputError className="mt-1" message={errors.role} />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">Specialite (optionnel)</label>
                            <input
                                type="text"
                                value={data.specialty}
                                onChange={(event) => setData('specialty', event.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            />
                            <InputError className="mt-1" message={errors.specialty} />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">Mot de passe</label>
                            <input
                                type="password"
                                value={data.password}
                                onChange={(event) => setData('password', event.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                required
                            />
                            <InputError className="mt-1" message={errors.password} />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">Confirmation mot de passe</label>
                            <input
                                type="password"
                                value={data.password_confirmation}
                                onChange={(event) => setData('password_confirmation', event.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                required
                            />
                        </div>

                        <label className="flex items-center gap-2 text-sm font-semibold">
                            <input
                                type="checkbox"
                                checked={data.is_admin}
                                onChange={(event) => setData('is_admin', event.target.checked)}
                                className="rounded border-slate-300 text-red-600 focus:ring-red-500"
                            />
                            Accorder les droits administrateur
                        </label>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? 'Creation...' : 'Creer le compte'}
                        </button>
                    </form>
                </article>
            </section>
        </AppLayout>
    );
}
