<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('teams', function (Blueprint $table): void {
            $table->string('invite_code', 24)->nullable()->unique()->after('logo_path');
        });

        $used = [];

        DB::table('teams')->select('id')->orderBy('id')->each(function (object $team) use (&$used): void {
            do {
                $code = Str::upper(Str::random(8));
            } while (isset($used[$code]));

            $used[$code] = true;

            DB::table('teams')->where('id', $team->id)->update(['invite_code' => $code]);
        });
    }

    public function down(): void
    {
        Schema::table('teams', function (Blueprint $table): void {
            $table->dropUnique(['invite_code']);
            $table->dropColumn('invite_code');
        });
    }
};
