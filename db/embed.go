// Package db ships the SQL migrations inside Go binaries.
package db

import "embed"

// Migrations holds every file in db/migrations, applied in name order.
//
//go:embed migrations/*.sql
var Migrations embed.FS
