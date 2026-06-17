<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\CampaignAction> $actions
 * @property-read int|null $actions_count
 * @property-read \App\Models\CampaignType|null $campaignType
 * @property-read \App\Models\User|null $createdBy
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\HealthProcedure> $healthProcedures
 * @property-read int|null $health_procedures_count
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\CampaignParticipant> $participants
 * @property-read int|null $participants_count
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Vaccination> $vaccinations
 * @property-read int|null $vaccinations_count
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Campaign newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Campaign newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Campaign published()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Campaign query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Campaign upcoming()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Campaign whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Campaign whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Campaign whereUpdatedAt($value)
 * @mixin \Eloquent
 */
class Campaign extends Model
{
    use HasFactory;
    protected $fillable = [
        'uuid',
        'title',
        'campaign_type_id',
        'description',
        'banner_url',
        'scheduled_at',
        'end_time',
        'location',
        'google_maps_url',
        'capacity',
        'status',
        'target_audience',
        'requirements',
        'created_by',
        'veterinarian_id',
        'reminded_3_days',
        'reminded_2_days',
        'reminded_1_days',
        'reminded_0_days',
        'banner_url',
        'note_position',
        'services_position',
        'flyer_layout',
    ];

    protected $casts = [
        'scheduled_at' => 'datetime',
        'end_time' => 'datetime:H:i',
        'flyer_layout' => 'array',
        'reminded_3_days' => 'boolean',
        'reminded_2_days' => 'boolean',
        'reminded_1_days' => 'boolean',
        'reminded_0_days' => 'boolean',
    ];

    // ── Scopes ─────────────────────────────────────────────────────────────

    public function scopePublished($query)
    {
        return $query->where('status', 'PUBLISHED');
    }

    public function scopeUpcoming($query)
    {
        return $query->whereIn('status', ['PUBLISHED', 'IN_PROGRESS'])
                     ->where('scheduled_at', '>=', today());
    }

    // ── Relations ──────────────────────────────────────────────────────────

    public function campaignType(): BelongsTo
    {
        return $this->belongsTo(CampaignType::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function participants(): HasMany
    {
        return $this->hasMany(CampaignParticipant::class);
    }

    public function actions(): HasMany
    {
        return $this->hasMany(CampaignAction::class);
    }

    public function vaccinations(): HasMany
    {
        return $this->hasMany(Vaccination::class);
    }

    public function healthProcedures(): HasMany
    {
        return $this->hasMany(HealthProcedure::class);
    }

    public function procedureTypes(): \Illuminate\Database\Eloquent\Relations\BelongsToMany
    {
        return $this->belongsToMany(ProcedureType::class, 'campaign_procedure_type');
    }

    public function veterinarian(): BelongsTo
    {
        return $this->belongsTo(User::class, 'veterinarian_id');
    }

    public function vaccineCatalogs(): \Illuminate\Database\Eloquent\Relations\BelongsToMany
    {
        return $this->belongsToMany(VaccineCatalog::class, 'campaign_vaccine_catalog');
    }
}