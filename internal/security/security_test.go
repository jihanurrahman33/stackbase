package security

import "testing"

func TestPasswordRoundTrip(t *testing.T) {
	hash, err := HashPassword("correct horse battery")
	if err != nil {
		t.Fatal(err)
	}
	for password, want := range map[string]bool{"correct horse battery": true, "wrong horse battery": false} {
		got, err := VerifyPassword(password, hash)
		if err != nil || got != want {
			t.Fatalf("VerifyPassword(%q) = %v, %v", password, got, err)
		}
	}
}

func TestVerifyRejectsGarbage(t *testing.T) {
	if _, err := VerifyPassword("x", "plaintext"); err == nil {
		t.Fatal("want an error for an unrecognised hash")
	}
}
