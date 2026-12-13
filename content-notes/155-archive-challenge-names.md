# Archive challenge names

The packaged localization export contains campaign and legacy challenge names. The 260 dated challenges in the October 28, 2026 cache have their own name tables. The importer matches those title rows to the wiki's dated challenge IDs and uses the existing picker and search index. Cookie Loops uses the Spanish title **Vueltas de Galleta**.

The private research tool `tools/export_archive_names.py` matches each title against the existing archive catalog. Import its name-only JSON as the optional third argument to `scripts/import-names.mjs`. A packaged-only refresh carries forward the existing Archive titles. The public export contains the displayed names.
