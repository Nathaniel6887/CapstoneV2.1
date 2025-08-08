<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class ListUsers extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'users:list';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'List all users in the database';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $users = \App\Models\User::all(['name', 'email', 'role']);
        
        $this->info('Users in database:');
        $this->table(
            ['Name', 'Email', 'Role'],
            $users->map(function($user) {
                return [$user->name, $user->email, $user->role];
            })->toArray()
        );
    }
}
