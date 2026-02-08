"use client"

import { useState } from "react"
import { useRouter, usePathname } from "next/navigation"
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
  const pathname = usePathname()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  
  const isCalculatorPage = pathname === "/betriebskosten/calculator"
  const isBillPage = pathname === "/betriebskosten/bill"
  const isUploadPage = pathname === "/betriebskosten" || pathname === "/"

  const handleDeleteData = () => {
    // Clear localStorage state
    billStore.resetBill()
    // Reset in-memory state by navigating away (causes remount)
    // Then navigate to home
    router.push("/betriebskosten")
    // Force a refresh to ensure all state is cleared
    if (typeof window !== "undefined") {
      window.location.href = "/betriebskosten"
    }
  }

  return (
    <>
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-3 sm:py-4">
          <nav className="flex items-center justify-between gap-2">
            <Link href="/betriebskosten" className="text-lg sm:text-xl font-semibold shrink-0">
              <span className="hidden sm:inline">Suffizienz & Betriebskosten</span>
              <span className="sm:hidden">Betriebskosten</span>
            </Link>
            <div className="flex items-center gap-2">
              {isCalculatorPage && (
                <Button variant="ghost" asChild size="sm" className="text-xs sm:text-sm">
                  <Link href="/betriebskosten/bill">Abrechnung</Link>
                </Button>
              )}
              {isBillPage && (
                <Button variant="default" asChild size="sm" className="text-xs sm:text-sm">
                  <Link href="/betriebskosten/calculator">Sparpotenzial berechnen</Link>
                </Button>
              )}
              {!isUploadPage && (
                <Button
                  variant="ghost"
                  onClick={() => setShowDeleteDialog(true)}
                  size="sm"
                  className="text-xs sm:text-sm"
                >
                  Löschen
                </Button>
              )}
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
