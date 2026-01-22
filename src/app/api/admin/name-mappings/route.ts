import { NextRequest, NextResponse } from 'next/server';
import { nameMappingDB } from '@/lib/database';

console.log('🔄 API route loaded/reloaded');

export async function GET(request: NextRequest) {
  try {
    // Get all table and column mappings
    const tableMappings = await nameMappingDB.getMappingsByType('table');
    const columnMappings = await nameMappingDB.getMappingsByType('column');

    // Convert to regular arrays to ensure compatibility
    const tableMappingsArray = Array.isArray(tableMappings) ? tableMappings : [];
    const columnMappingsArray = Array.isArray(columnMappings) ? columnMappings : [];

    // Debug the actual data
    console.log('API: Raw tableMappings type:', typeof tableMappings, Array.isArray(tableMappings));
    console.log('API: Raw tableMappings[0]:', tableMappingsArray[0]);
    console.log('API: Converting tableMappings...');

    const processedTableMappings = tableMappingsArray.map(mapping => ({
      transformedName: mapping.transformed_name,
      originalName: mapping.original_name
    }));

    const processedColumnMappings = columnMappingsArray.map(mapping => ({
      transformedName: mapping.transformed_name,
      originalName: mapping.original_name,
      sectionName: mapping.section_name
    }));

    console.log('API: Processed tableMappings[0]:', processedTableMappings[0]);

    return NextResponse.json({
      success: true,
      data: {
        tableMappings: processedTableMappings,
        columnMappings: processedColumnMappings
      }
    });
  } catch (error) {
    console.error('Error fetching name mappings:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch name mappings' },
      { status: 500 }
    );
  }
}
