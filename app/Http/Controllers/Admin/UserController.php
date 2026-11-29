<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateUserRoleRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    /**
     * Consistent PostgreSQL transaction-level advisory lock key for admin role mutations.
     */
    private const ADMIN_ROLE_LOCK_KEY = 9001001;

    public function index(Request $request): Response
    {
        $search = trim((string) $request->string('search'));
        $role = (string) $request->string('role');

        $query = User::query()
            ->select(['id', 'name', 'email', 'role', 'created_at'])
            ->withCount('orders');

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('name', 'ilike', "%{$search}%")
                    ->orWhere('email', 'ilike', "%{$search}%");
            });
        }

        if (in_array($role, [User::ROLE_CUSTOMER, User::ROLE_ADMIN], true)) {
            $query->where('role', $role);
        } else {
            $role = '';
        }

        $users = $query->latest('id')->paginate(10)->withQueryString();

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'filters' => [
                'search' => $search,
                'role' => $role,
            ],
            'roles' => [User::ROLE_CUSTOMER, User::ROLE_ADMIN],
        ]);
    }

    public function show(User $user): Response
    {
        $orders = $user->orders()
            ->withCount('items')
            ->latest('id')
            ->paginate(10);

        return Inertia::render('Admin/Users/Show', [
            'targetUser' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'created_at' => $user->created_at,
            ],
            'orders' => $orders,
            'roles' => [User::ROLE_CUSTOMER, User::ROLE_ADMIN],
        ]);
    }

    /**
     * Update a user's role safely using a PostgreSQL transaction-level advisory lock
     * to prevent concurrent requests from demoting the last remaining admin.
     *
     * @throws ValidationException
     */
    public function updateRole(UpdateUserRoleRequest $request, User $user): RedirectResponse
    {
        $newRole = (string) $request->validated('role');
        $actor = $request->user();

        DB::transaction(function () use ($user, $newRole, $actor): void {
            if (DB::getDriverName() === 'pgsql') {
                DB::statement('SELECT pg_advisory_xact_lock(?)', [self::ADMIN_ROLE_LOCK_KEY]);
            }

            $lockedUser = User::query()
                ->whereKey($user->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ((int) $lockedUser->id === (int) $actor->id && $newRole !== User::ROLE_ADMIN) {
                throw ValidationException::withMessages([
                    'role' => 'You cannot demote your own administrator account.',
                ]);
            }

            if ($lockedUser->role === User::ROLE_ADMIN && $newRole !== User::ROLE_ADMIN) {
                $adminCount = User::query()
                    ->where('role', User::ROLE_ADMIN)
                    ->count();

                if ($adminCount <= 1) {
                    throw ValidationException::withMessages([
                        'role' => 'Cannot demote the last remaining administrator.',
                    ]);
                }
            }

            $lockedUser->role = $newRole;
            $lockedUser->save();
        });

        return back()->with('success', 'User role updated successfully.');
    }
}
