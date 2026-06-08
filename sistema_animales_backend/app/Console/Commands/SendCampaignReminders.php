<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Campaign;
use App\Services\NotificationService;
use Carbon\Carbon;

class SendCampaignReminders extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'campaigns:remind';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send automated reminders for upcoming campaigns (3, 2, 1 days before, and day of).';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Iniciando envío de recordatorios de campañas...');

        // Solo buscar campañas que estén publicadas y programadas para el futuro o hoy
        $campaigns = Campaign::where('status', 'PUBLISHED')
            ->whereDate('scheduled_at', '>=', Carbon::today())
            ->whereDate('scheduled_at', '<=', Carbon::today()->addDays(3))
            ->get();

        $count = 0;

        foreach ($campaigns as $campaign) {
            $daysDiff = Carbon::today()->diffInDays(Carbon::parse($campaign->scheduled_at)->startOfDay(), false);

            $title = '';
            $message = '';

            if ($daysDiff == 3) {
                if ($campaign->reminded_3_days) continue;
                $title = 'Campaña en 3 días: ' . mb_substr($campaign->title, 0, 20) . '...';
                $message = "¡Faltan solo 3 días para la campaña '{$campaign->title}'! Anímate a participar este " . Carbon::parse($campaign->scheduled_at)->format('d/m/Y') . ".";
                $campaign->update(['reminded_3_days' => true]);
            } elseif ($daysDiff == 2) {
                if ($campaign->reminded_2_days) continue;
                $title = 'Campaña en 2 días: ' . mb_substr($campaign->title, 0, 20) . '...';
                $message = "¡Faltan 2 días para la campaña '{$campaign->title}'! Te esperamos.";
                $campaign->update(['reminded_2_days' => true]);
            } elseif ($daysDiff == 1) {
                if ($campaign->reminded_1_days) continue;
                $title = '¡Mañana es la campaña!';
                $message = "Mañana se realizará la campaña '{$campaign->title}'. No te lo pierdas.";
                $campaign->update(['reminded_1_days' => true]);
            } elseif ($daysDiff == 0) {
                if ($campaign->reminded_0_days) continue;
                $title = '¡Hoy es la campaña!';
                $message = "¡Llegó el día! Hoy es la campaña '{$campaign->title}'. Te esperamos.";
                $campaign->update(['reminded_0_days' => true]);
            } else {
                continue; // En caso de que no coincida exactamente
            }

            // Notificar a todos los usuarios activos
            NotificationService::broadcastToActiveUsers($title, $message, $campaign);
            $count++;
            $this->info("Recordatorio enviado para la campaña ID {$campaign->id} (Faltan {$daysDiff} días).");
        }

        $this->info("Proceso finalizado. {$count} recordatorios enviados.");
    }
}
