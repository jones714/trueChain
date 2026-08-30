"use client";

import * as React from "react";
import { PageContainer } from "@/components/page-container";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, History, PackageSearch, ScanLine, Download, Boxes, BarChartBig, BellRing, Zap, Link2, CheckSquare } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useInventory, useInventoryStats } from "@/hooks/use-inventory";

export default function InventoryPage() {
  const [showAddItemDialog, setShowAddItemDialog] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();

  // Fetch inventory data
  const { items, loading: itemsLoading } = useInventory({ limitCount: 50 });
  const { stats, loading: statsLoading } = useInventoryStats();

  // Form state
  const [formData, setFormData] = React.useState({
    itemType: "",
    name: "",
    metrcTag: "",
    quantity: "",
    unit: "",
    location: "",
  });

  const resetForm = () => {
    setFormData({
      itemType: "",
      name: "",
      metrcTag: "",
      quantity: "",
      unit: "",
      location: "",
    });
  };

  const handleAddItem = async () => {
    // Validation
    if (!formData.itemType) {
      toast({
        title: "Validation Error",
        description: "Please select an item type",
        variant: "destructive",
      });
      return;
    }

    if (!formData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a name/strain",
        variant: "destructive",
      });
      return;
    }

    if (!formData.quantity || parseFloat(formData.quantity) <= 0) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid quantity",
        variant: "destructive",
      });
      return;
    }

    if (!formData.unit) {
      toast({
        title: "Validation Error",
        description: "Please select a unit",
        variant: "destructive",
      });
      return;
    }

    if (!formData.location) {
      toast({
        title: "Validation Error",
        description: "Please select a location",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Parse location into facility and room
      const [facility, room] = formData.location.split('-room-');

      // Create inventory item document
      const inventoryItem = {
        itemType: formData.itemType,
        name: formData.name.trim(),
        metrcTag: formData.metrcTag.trim() || null,
        quantity: parseFloat(formData.quantity),
        unit: formData.unit,
        location: {
          facilityId: facility,
          room: room ? `Room ${room}` : 'Storage',
          fullLocation: formData.location,
        },
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: 'current-user', // TODO: Replace with actual user ID from auth
      };

      // Save to Firestore
      // Using a global inventory collection for now
      // In production, you might want: facilities/{facilityId}/inventory
      await addDoc(collection(db, 'inventory'), inventoryItem);

      toast({
        title: "Success!",
        description: `${formData.name} has been added to inventory`,
      });

      resetForm();
      setShowAddItemDialog(false);
    } catch (error) {
      console.error('Error adding inventory item:', error);
      toast({
        title: "Error",
        description: "Failed to add item. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <PageContainer>
      <PageHeader
        title="Comprehensive Inventory Management"
        description="Track cannabis products (bulk, packaged, sold), operational hardware, and ensure full traceability across multiple facilities and licenses. Includes tracking for non-METRC/sample batches.">
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setShowAddItemDialog(true)}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Item
          </Button>
           <Button variant="outline">
            <ScanLine className="mr-2 h-4 w-4" /> Scan Item
          </Button>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" /> Export Data
          </Button>
        </div>
      </PageHeader>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bulk Cannabis Stock</CardTitle>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" className="h-4 w-4 text-muted-foreground"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"></path><path d="M15 11h.01"></path><path d="M9 11h.01"></path></svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? "..." : `${stats.cannabisBulkTotal.toFixed(1)} kg`}
            </div>
            <p className="text-xs text-muted-foreground">Tracked by strain, batch, location</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Packaged Cannabis Units</CardTitle>
            <PackageSearch className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? "..." : `${stats.cannabisPackagedTotal.toLocaleString()} Units`}
            </div>
            <p className="text-xs text-muted-foreground">METRC tagged, ready for sale/transfer</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Operational Hardware</CardTitle>
            <Boxes className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? "..." : `${stats.hardwareTotal.toLocaleString()} Items`}
            </div>
            <p className="text-xs text-muted-foreground">Jars, labels, cones, packaging</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
             <BarChartBig className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {itemsLoading ? "..." : items.length}
            </div>
            <p className="text-xs text-muted-foreground">Across all facilities and types</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                    <CardTitle>Detailed Inventory List</CardTitle>
                    <CardDescription>Comprehensive view of all items (cannabis & hardware) with METRC tags, quantities, locations, batch data (test results, waste logs, source), and status. Supports multi-location, multi-license views, and tracking of non-METRC/sample batches.</CardDescription>
                </div>
                 <div className="flex items-center gap-2">
                    <Input placeholder="Search inventory (tag, name, batch...)" className="max-w-xs" />
                    <Button variant="outline">Filters</Button>
                 </div>
            </div>
        </CardHeader>
        <CardContent>
          {itemsLoading ? (
            <div className="mt-4 p-8 text-center text-muted-foreground">
              <p>Loading inventory...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="mt-4 p-8 border border-dashed rounded-md text-center text-muted-foreground">
              <PackageSearch className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <p className="mt-2 text-base">No inventory items yet</p>
              <p className="text-xs">Click "Add Item" to add your first inventory item</p>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b">
                  <tr className="text-left">
                    <th className="pb-2 font-medium">Name/Strain</th>
                    <th className="pb-2 font-medium">Type</th>
                    <th className="pb-2 font-medium">METRC Tag</th>
                    <th className="pb-2 font-medium">Quantity</th>
                    <th className="pb-2 font-medium">Location</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id} className="border-b last:border-0">
                      <td className="py-3 font-medium">{item.name}</td>
                      <td className="py-3">
                        <span className="text-xs px-2 py-1 rounded-full bg-secondary">
                          {item.itemType === 'cannabis-bulk' ? 'Bulk' :
                           item.itemType === 'cannabis-packaged' ? 'Packaged' : 'Hardware'}
                        </span>
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {item.metrcTag || 'N/A'}
                      </td>
                      <td className="py-3">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="py-3 text-sm">
                        {item.location.facilityId.replace('facility-', 'Facility ')} - {item.location.room}
                      </td>
                      <td className="py-3">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          item.status === 'active' ? 'bg-green-500/10 text-green-500' :
                          item.status === 'depleted' ? 'bg-red-500/10 text-red-500' :
                          'bg-gray-500/10 text-gray-500'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center text-lg"><BellRing className="mr-2 h-5 w-5 text-primary"/>Automated Alerts & Notifications</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">Receive real-time alerts for low stock levels, upcoming product expirations, and custom reorder thresholds to optimize inventory flow.</p>
                <Button variant="link" size="sm" className="p-0 h-auto text-primary mt-2">Configure Alerts</Button>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center text-lg"><Zap className="mr-2 h-5 w-5 text-primary"/>Inventory Forecasting</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">Leverage harvest schedules and sales data to predict future inventory needs, helping to prevent stockouts and overstock situations.</p>
                 <Button variant="link" size="sm" className="p-0 h-auto text-primary mt-2">View Forecast Models</Button>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle className="flex items-center text-lg"><Link2 className="mr-2 h-5 w-5 text-primary"/>Key Integrations</CardTitle>
            </CardHeader>
            <CardContent>
                <ul className="space-y-1 text-sm text-muted-foreground">
                    <li><strong className="text-foreground">METRC/BioTrack:</strong> Full state traceability sync.</li>
                    <li><strong className="text-foreground">LeafLink:</strong> Sync B2B wholesale orders.</li>
                </ul>
                 <Button variant="link" size="sm" className="p-0 h-auto text-primary mt-2">Manage Integrations</Button>
            </CardContent>
        </Card>
      </div>
       <Card className="mt-6">
            <CardHeader>
                <CardTitle className="flex items-center text-lg"><CheckSquare className="mr-2 h-5 w-5 text-primary"/>Reconciliation & Audit Trails</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                    <div>
                        <h4 className="font-semibold">Inventory Reconciliation</h4>
                        <p className="text-sm text-muted-foreground mt-1">Streamlined workflows for periodic inventory counts and variance reporting. Easily identify discrepancies and adjust stock levels with full audit logs.</p>
                        <Button variant="outline" className="mt-3">Start New Reconciliation</Button>
                    </div>
                    <div>
                        <h4 className="font-semibold">Detailed Audit Logs</h4>
                        <p className="text-sm text-muted-foreground mt-1">Track all inventory movements, adjustments, and user actions with timestamps. Ensure accountability and compliance.</p>
                        <Button variant="outline" className="mt-3"><History className="mr-2 h-4 w-4"/> View Full Audit Log</Button>
                    </div>
                </div>
            </CardContent>
        </Card>

      {/* Add Item Dialog */}
      <Dialog open={showAddItemDialog} onOpenChange={setShowAddItemDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Add Inventory Item</DialogTitle>
            <DialogDescription>
              Add a new cannabis product or operational hardware item to your inventory.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="item-type" className="text-right">
                Item Type
              </Label>
              <Select
                value={formData.itemType}
                onValueChange={(value) => setFormData({ ...formData, itemType: value })}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select item type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cannabis-bulk">Cannabis - Bulk</SelectItem>
                  <SelectItem value="cannabis-packaged">Cannabis - Packaged</SelectItem>
                  <SelectItem value="hardware">Operational Hardware</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name/Strain
              </Label>
              <Input
                id="name"
                placeholder="e.g., Blue Dream"
                className="col-span-3"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="metrc-tag" className="text-right">
                METRC Tag
              </Label>
              <Input
                id="metrc-tag"
                placeholder="Optional for non-METRC items"
                className="col-span-3"
                value={formData.metrcTag}
                onChange={(e) => setFormData({ ...formData, metrcTag: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="quantity" className="text-right">
                Quantity
              </Label>
              <div className="col-span-3 flex gap-2">
                <Input
                  id="quantity"
                  type="number"
                  placeholder="0"
                  className="flex-1"
                  min="0"
                  step="0.01"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                />
                <Select
                  value={formData.unit}
                  onValueChange={(value) => setFormData({ ...formData, unit: value })}
                >
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="Unit" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="g">g</SelectItem>
                    <SelectItem value="units">units</SelectItem>
                    <SelectItem value="pieces">pieces</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="location" className="text-right">
                Location
              </Label>
              <Select
                value={formData.location}
                onValueChange={(value) => setFormData({ ...formData, location: value })}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select facility/room" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="facility-a-room-1">Facility A - Room 1</SelectItem>
                  <SelectItem value="facility-a-room-2">Facility A - Room 2</SelectItem>
                  <SelectItem value="facility-b-storage">Facility B - Storage</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                resetForm();
                setShowAddItemDialog(false);
              }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddItem}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Adding..." : "Add Item"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
