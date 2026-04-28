#!/bin/bash

# 🚀 VirgoISBnb - GitHub Push Script
# This script automates pushing your repository to GitHub

set -e

echo "📦 VirgoISBnb GitHub Push Script"
echo "================================="
echo

# Check if we're in the right directory
if [ ! -d ".git" ]; then
    echo "❌ Error: Not in a git repository"
    exit 1
fi

# Check git status
echo "📋 Repository Status:"
git status --short | head -10
echo

# Verify remote is configured
if ! git remote get-url origin &>/dev/null; then
    echo "❌ Error: No remote configured"
    exit 1
fi

REMOTE_URL=$(git remote get-url origin)
echo "🔗 Remote URL: $REMOTE_URL"
echo

# Check if there are unpushed commits
UNPUSHED=$(git rev-list --count origin/main..main 2>/dev/null || echo "0")
if [ "$UNPUSHED" = "0" ] && git rev-parse origin/main &>/dev/null; then
    echo "✅ All commits already pushed!"
    exit 0
fi

echo "📤 Pushing to GitHub..."
if git push -u origin main 2>&1; then
    echo
    echo "✅ SUCCESS! Repository pushed to GitHub"
    echo
    echo "📍 Your repository is now live at:"
    echo "   https://github.com/akashbirhade/virgoisbnb"
    echo
    echo "📊 Statistics:"
    echo "   - Commits: $(git rev-list --count main)"
    echo "   - Files: $(git ls-files | wc -l)"
    exit 0
else
    echo
    echo "❌ Push failed. Authentication issue detected."
    echo
    echo "📋 To complete the push, you need a GitHub Personal Access Token:"
    echo "   1. Visit: https://github.com/settings/tokens"
    echo "   2. Click 'Generate new token (classic)'"
    echo "   3. Scopes: repo, read:user"
    echo "   4. Run this command with your token:"
    echo
    echo "      git remote set-url origin https://YOUR_TOKEN@github.com/akashbirhade/virgoisbnb.git"
    echo "      git push -u origin main"
    echo
    exit 1
fi
