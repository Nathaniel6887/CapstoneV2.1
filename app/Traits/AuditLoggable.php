<?php

namespace App\Traits;

use App\Models\AuditLog;
use Illuminate\Support\Facades\Auth;

trait AuditLoggable
{
    protected function logAudit($action, $module, $description, $oldValues = null, $newValues = null)
    {
        AuditLog::create([
            'user_id' => Auth::id(),
            'action' => $action,
            'module' => $module,
            'description' => $description,
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
        ]);
    }

    protected function logCreate($module, $description, $newValues = null)
    {
        $this->logAudit('create', $module, $description, null, $newValues);
    }

    protected function logUpdate($module, $description, $oldValues = null, $newValues = null)
    {
        $this->logAudit('update', $module, $description, $oldValues, $newValues);
    }

    protected function logDelete($module, $description, $oldValues = null)
    {
        $this->logAudit('delete', $module, $description, $oldValues, null);
    }

    protected function logView($module, $description)
    {
        $this->logAudit('view', $module, $description);
    }
} 