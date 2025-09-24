import { Car, Plus } from "lucide-react"

export function EmptyCarsState() {
  return (
    <div className="flex flex-col my-auto items-center justify-center px-4">
      <div className="bg-muted/50 rounded-full p-6 mb-6">
        <Car className="h-12 w-12 text-muted-foreground" />
      </div>
      <h2 className="text-2xl font-semibold text-foreground mb-2">No cars in your fleet yet</h2>
      <p className="text-muted-foreground text-center max-w-md mb-6">
        Start building your car collection by adding your first vehicle. Track details, manage rates, and organize your
        entire fleet in one place.
      </p>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>Click the</span>
        <div className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground">
          <Plus className="h-3 w-3" />
        </div>
        <span>button to get started</span>
      </div>
    </div>
  )
}
