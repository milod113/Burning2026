<?php

namespace Tests\Unit;

use App\Services\KidneyService;
use PHPUnit\Framework\TestCase;

class KidneyServiceTest extends TestCase
{
    public function test_detects_oliguria(): void
    {
        $service = new KidneyService();

        $this->assertSame('OLIGURIE (DANGER)', $service->analyzeFunction(20, 70));
    }

    public function test_detects_polyuria(): void
    {
        $service = new KidneyService();

        $this->assertSame('POLYURIE', $service->analyzeFunction(90, 70));
    }

    public function test_detects_normal_function(): void
    {
        $service = new KidneyService();

        $this->assertSame('NORMAL', $service->analyzeFunction(45, 70));
    }
}
