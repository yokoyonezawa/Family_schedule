<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ChecklistItemController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\FamilyController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PushSubscriptionController;
use Illuminate\Support\Facades\Route;

// ログインしていなくても使えるAPI(1分に10回まで)
Route::middleware('throttle:10,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// ログインが必要なAPI
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/family', [FamilyController::class, 'update']);
    Route::post('/family/invite-code', [AuthController::class, 'regenerateInviteCode']);

    Route::apiResource('events', EventController::class);
    Route::post('/events/{event}/checklist-items', [ChecklistItemController::class, 'store']);
    Route::post('/events/{event}/checklist-items/bulk', [ChecklistItemController::class, 'bulkStore']);
    Route::patch('/checklist-items/{checklistItem}', [ChecklistItemController::class, 'update']);
    Route::delete('/checklist-items/{checklistItem}', [ChecklistItemController::class, 'destroy']);
    Route::apiResource('members', MemberController::class)->except(['show']);

    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/read-all', [NotificationController::class, 'readAll']);
    Route::post('/notifications/{id}/read', [NotificationController::class, 'read']);

    Route::get('/push/public-key', [PushSubscriptionController::class, 'publicKey']);
    Route::post('/push-subscriptions', [PushSubscriptionController::class, 'store']);
    Route::delete('/push-subscriptions', [PushSubscriptionController::class, 'destroy']);
    Route::post('/push/test', [PushSubscriptionController::class, 'test']);
});
