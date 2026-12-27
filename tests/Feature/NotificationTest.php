<?php

namespace Tests\Feature;

use App\Actions\ReviewSubmissionAction;
use App\Models\Friendship;
use App\Models\Mission;
use App\Models\Submission;
use App\Models\Team;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class NotificationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_notifications_page_requires_authentication(): void
    {
        $this->get('/notifications')->assertRedirect('/login');
    }

    public function test_team_appreciation_notifies_recipient_and_marks_read(): void
    {
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($farhan)
            ->post('/teams/nusantara-bridges/appreciations', [
                'recipient_id' => $raka->id,
                'message' => 'Terima kasih sudah memimpin diskusi aksesibilitas!',
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $notification = $raka->notifications()->where('type', 'appreciation_received')->first();
        $this->assertNotNull($notification);
        $this->assertSame("/teams/{$team->slug}", $notification->data['url'] ?? null);
        $this->assertSame(1, $raka->notifications()->whereNull('read_at')->count());

        $this->actingAs($raka)
            ->get('/notifications')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Notifications/Index')
                ->where('unread_count', 1)
                ->has('notifications', 1)
                ->where('notifications.0.type', 'appreciation_received'));

        $this->actingAs($raka)
            ->post("/notifications/{$notification->id}/read")
            ->assertRedirect("/teams/{$team->slug}");

        $this->assertNotNull($notification->fresh()->read_at);

        $this->actingAs($raka)
            ->post('/notifications/read-all')
            ->assertRedirect();

        $this->assertSame(0, $raka->notifications()->whereNull('read_at')->count());
    }

    public function test_notification_cannot_be_opened_or_marked_read_by_another_user(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();

        $this->actingAs($raka)->post('/friends', ['user_id' => $aiko->id])->assertRedirect();
        $friendship = Friendship::between($raka->id, $aiko->id);
        $this->assertNotNull($friendship);

        $notification = $aiko->notifications()->where('type', 'friend_request')->firstOrFail();

        $this->actingAs($raka)
            ->post("/notifications/{$notification->id}/read")
            ->assertNotFound();

        $this->assertNull($notification->fresh()->read_at);
    }

    public function test_accepted_friends_receive_stamp_notification_when_friend_completes_mission(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();

        Friendship::create([
            'requester_id' => $raka->id,
            'addressee_id' => $aiko->id,
            'status' => Friendship::STATUS_ACCEPTED,
        ]);
        Friendship::create([
            'requester_id' => $raka->id,
            'addressee_id' => $farhan->id,
            'status' => Friendship::STATUS_PENDING,
        ]);

        $mission = Mission::where('slug', 'student-digital-safety-guide')->with('steps')->firstOrFail();

        $this->actingAs($raka)->post("/missions/{$mission->slug}/start")->assertRedirect();
        foreach ($mission->steps as $step) {
            $this->actingAs($raka)
                ->patch("/missions/{$mission->slug}/steps", ['step_id' => $step->id])
                ->assertRedirect();
        }
        $this->actingAs($raka)
            ->post("/missions/{$mission->slug}/submit", [
                'reflection_text' => 'I drafted a 3-point phishing and strong password checklist and shared it with my classmates.',
            ])
            ->assertRedirect()
            ->assertSessionHas('new_stamp');

        $this->assertTrue($aiko->notifications()->where('type', 'friend_stamp')->exists());
        $this->assertFalse($farhan->notifications()->where('type', 'friend_stamp')->exists());
        $this->assertFalse($raka->notifications()->where('type', 'friend_stamp')->exists());
    }

    public function test_accepted_friends_receive_stamp_notification_when_mentor_approves_submission(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();

        Friendship::create([
            'requester_id' => $raka->id,
            'addressee_id' => $aiko->id,
            'status' => Friendship::STATUS_ACCEPTED,
        ]);

        $pending = Submission::where('status', 'submitted')
            ->whereHas('participation', fn ($q) => $q->where('user_id', $raka->id))
            ->firstOrFail();

        app(ReviewSubmissionAction::class)->execute(
            $admin,
            $pending,
            'approve',
            'Great documented book drive across three classes!',
        );

        $notification = $aiko->notifications()->where('type', 'friend_stamp')->first();
        $this->assertNotNull($notification);
        $this->assertSame('verified_gold', $notification->data['verification_badge'] ?? null);
    }
}
