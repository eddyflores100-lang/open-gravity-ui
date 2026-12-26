async function main() {
    const { processAiMessage } = await import('./src/lib/ai_logic.ts');

    async function test() {
        try {
            console.log('Testing processAiMessage...');
            const res = await processAiMessage('Test message');
            console.log('Result:', JSON.stringify(res, null, 2));
        } catch (e) {
            console.error('TEST_FAILED:', e.message);
            console.error(e.stack);
        }
    }

    await test();
}

main().catch((error) => {
    console.error(error instanceof Error ? error.message : "Script failed");
    process.exitCode = 1;
});
