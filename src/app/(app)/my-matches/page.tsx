
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle } from "lucide-react";
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function MyMatchesPage() {
    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold font-headline">My Created Matches</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Matches You've Organized</CardTitle>
                    <CardDescription>A record of games you've created, both past and upcoming.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Sport</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow>
                                <TableCell colSpan={6} className="h-48 text-center">
                                  <h3 className="text-lg font-semibold">You haven't created any matches yet.</h3>
                                   <Button asChild className="mt-4">
                                        <Link href="/create-match">
                                        <PlusCircle className="mr-2 h-4 w-4" />
                                            Create a Match
                                        </Link>
                                    </Button>
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
