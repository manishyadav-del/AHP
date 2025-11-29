import { NextResponse } from "next/server";
import db from "../../../../../../lib/db";
import { ResultSetHeader } from "mysql2/promise";

//-------------------------DELETE Magazine-------------------------------
export async function DELETE(
    request: Request,
    context: { params: Promise<{ slug: string }> }
) {
    const { slug } = await context.params;

    if (!slug) {
        return NextResponse.json(
            { message: "Missing slug parameter" },
            { status: 400 }
        );
    }

    try {
        const sql = "UPDATE magazines SET status = 0 WHERE magazine_slug = ?";
        const [result] = await db.query<ResultSetHeader>(sql, [slug]);

        console.log("Rows affected:", result.affectedRows);

        if (result.affectedRows === 0) {
            return NextResponse.json(
                { message: "Failed to delete Magazine (slug not found)" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: "Magazine deleted (status set to 0) successfully",
        });
    } catch (error) {
        console.error("Error deleting Magazine:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { message: "Error deleting Magazine", error: errorMessage },
            { status: 500 }
        );
    }
}
