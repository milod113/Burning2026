<?php

namespace Tests\Unit;

use App\Models\Admission;
use App\Services\ResuscitationService;
use PHPUnit\Framework\TestCase;

class ResuscitationServiceTest extends TestCase
{
    public function test_calculate_parkland_without_inhalation_injury(): void
    {
        $admission = new Admission([
            'weight_kg' => 70,
            'tbsa_percentage' => 20,
            'inhalation_injury' => false,
        ]);

        $service = new ResuscitationService();
        $result = $service->calculateParkland($admission);

        $this->assertSame(5600.0, $result['total_24h']);
        $this->assertSame(2800.0, $result['first_8h']);
        $this->assertSame(2800.0, $result['next_16h']);
    }

    public function test_calculate_parkland_with_inhalation_injury(): void
    {
        $admission = new Admission([
            'weight_kg' => 70,
            'tbsa_percentage' => 20,
            'inhalation_injury' => true,
        ]);

        $service = new ResuscitationService();
        $result = $service->calculateParkland($admission);

        $this->assertSame(7280.0, $result['total_24h']);
        $this->assertSame(3640.0, $result['first_8h']);
        $this->assertSame(3640.0, $result['next_16h']);
    }
}
