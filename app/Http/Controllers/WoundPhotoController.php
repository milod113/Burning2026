<?php

namespace App\Http\Controllers;

use App\Models\WoundPhoto;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class WoundPhotoController extends Controller
{
    public function show(WoundPhoto $woundPhoto)
    {
        return Storage::disk($this->resolveDisk())->response($woundPhoto->image_path);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'admission_id' => ['required', 'integer', 'exists:admissions,id'],
            'body_part' => ['required', 'string', 'max:120'],
            'stage' => ['required', Rule::in(['J0_initial', 'pre_op', 'post_graft', 'healing', 'scar'])],
            'image' => ['required', 'image', 'max:10240'],
            'notes' => ['nullable', 'string', 'max:5000'],
            'taken_at' => ['required', 'date'],
        ]);

        $request->validate([
            'body_part' => [
                Rule::exists('burn_injuries', 'body_part')->where(
                    fn ($query) => $query->where('admission_id', $validated['admission_id'])
                ),
            ],
        ], [
            'body_part.exists' => 'La zone anatomique doit exister dans la cartographie des brulures.',
        ]);

        $path = $request->file('image')->store('wound-photos', [
            'disk' => $this->resolveDisk(),
        ]);

        WoundPhoto::create([
            'admission_id' => $validated['admission_id'],
            'body_part' => $validated['body_part'],
            'stage' => $validated['stage'],
            'image_path' => $path,
            'notes' => $validated['notes'] ?? null,
            'taken_at' => $validated['taken_at'],
        ]);

        return back()->with('success', 'Photo enregistree avec succes.');
    }

    private function resolveDisk(): string
    {
        $privateDisk = config('filesystems.disks.s3-private');
        $hasPrivateCredentials = ! empty($privateDisk['bucket'])
            && ! empty($privateDisk['key'])
            && ! empty($privateDisk['secret']);

        return $hasPrivateCredentials ? 's3-private' : config('filesystems.default', 'local');
    }
}
