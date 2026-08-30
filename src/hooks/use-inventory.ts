"use client";

import { useState, useEffect } from "react";
import { collection, query, onSnapshot, orderBy, limit, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface InventoryItem {
  id: string;
  itemType: 'cannabis-bulk' | 'cannabis-packaged' | 'hardware';
  name: string;
  metrcTag: string | null;
  quantity: number;
  unit: 'kg' | 'g' | 'units' | 'pieces';
  location: {
    facilityId: string;
    room: string;
    fullLocation: string;
  };
  status: 'active' | 'inactive' | 'depleted';
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface InventoryStats {
  cannabisBulkTotal: number;
  cannabisPackagedTotal: number;
  hardwareTotal: number;
}

/**
 * Hook to fetch inventory items with optional filtering
 */
export function useInventory(options?: {
  itemType?: string;
  facilityId?: string;
  limitCount?: number;
}) {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const inventoryRef = collection(db, 'inventory');

    // Build query with optional filters
    let q = query(inventoryRef, orderBy('createdAt', 'desc'));

    if (options?.itemType) {
      q = query(q, where('itemType', '==', options.itemType));
    }

    if (options?.facilityId) {
      q = query(q, where('location.facilityId', '==', options.facilityId));
    }

    if (options?.limitCount) {
      q = query(q, limit(options.limitCount));
    } else {
      q = query(q, limit(100)); // Default limit
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const inventoryData: InventoryItem[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() || new Date(),
          updatedAt: doc.data().updatedAt?.toDate() || new Date(),
        })) as InventoryItem[];

        setItems(inventoryData);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Error listening to inventory:', err);

        const errorCode = (err as any).code;
        if (errorCode === 'unavailable' || errorCode === 'deadline-exceeded') {
          console.log('⚠️ Transient network error on inventory listener');
        }

        setError(err as Error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [options?.itemType, options?.facilityId, options?.limitCount]);

  return { items, loading, error };
}

/**
 * Hook to calculate inventory statistics
 */
export function useInventoryStats() {
  const { items, loading } = useInventory({ limitCount: 1000 });

  const stats: InventoryStats = {
    cannabisBulkTotal: 0,
    cannabisPackagedTotal: 0,
    hardwareTotal: 0,
  };

  items.forEach((item) => {
    if (item.status === 'active') {
      switch (item.itemType) {
        case 'cannabis-bulk':
          // Convert to kg if needed
          const kgAmount = item.unit === 'g' ? item.quantity / 1000 : item.quantity;
          stats.cannabisBulkTotal += kgAmount;
          break;
        case 'cannabis-packaged':
          stats.cannabisPackagedTotal += item.quantity;
          break;
        case 'hardware':
          stats.hardwareTotal += item.quantity;
          break;
      }
    }
  });

  return { stats, loading };
}
