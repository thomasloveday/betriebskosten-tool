"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { billStore } from "@/lib/store"

export function Header() {
  const router = useRouter()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const handleLoadDemo = () => {
    billStore.loadDemoBill()
    router.push("/bill")
  }

  const handleDeleteData = () => {
    // Clear localStorage state
    billStore.resetBill()
    // Reset in-memory state by navigating away (causes remount)
    // Then navigate to home
    router.push("/")
    // Force a refresh to ensure all state is cleared
    if (typeof window !== "undefined") {
      window.location.href = "/"
    }
  }

  return (
    <>
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4">
          <nav className="flex items-center justify-between">
            <Link href="/" className="text-xl font-semibold">
              Suffizienz & Betriebskosten
            </Link>
            <div className="flex items-center gap-2">
              <Button variant="ghost" asChild>
                <Link href="/">Start</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link href="/bill">Abrechnung</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link href="/calculator">Rechner</Link>
              </Button>
              <div className="ml-2 pl-2 border-l">
                <Button variant="ghost" onClick={handleLoadDemo} size="sm">
                  Demo laden
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setShowDeleteDialog(true)}
                  size="sm"
                >
                  Daten löschen
                </Button>
              </div>
            </div>
          </nav>
        </div>
      </header>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Daten löschen</AlertDialogTitle>
            <AlertDialogDescription>
              Möchtest du wirklich alle gespeicherten Daten löschen? Diese
              Aktion kann nicht rückgängig gemacht werden.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteData}>
              Daten löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
