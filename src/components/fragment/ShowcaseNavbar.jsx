import "bootstrap/dist/css/bootstrap.min.css";
import React, { useEffect, useRef, useState } from "react";
import { Container, Nav, Navbar, Offcanvas } from "react-bootstrap";
import { BiChevronRight, BiLogIn } from "react-icons/bi";
import { Link, useNavigate } from "react-router-dom";
import Brand from "./Brand";
import MobileOffcanvasScrollGuard from "./MobileOffcanvasScrollGuard";
import Menu from "../assets/img/menu.png";
import "../assets/scss/ShowcaseNavbar.scss";

function ShowcaseNavbar({ nav1, nav2, nav4 }) {
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const pendingNavigationRef = useRef("");
    const navigate = useNavigate();

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };

        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    const navItems = [
        { label: "功能特色", hint: "孩子每天會使用的核心功能", href: nav1 },
        { label: "學習方式", hint: "英文班與課後自主練習", href: nav2 },
        { label: "常見問題", hint: "年齡與裝置使用說明", href: nav4 },
        { label: "給家長", hint: "家長怎麼陪孩子一起使用", to: "/parents" },
        { label: "單字島", hint: "免費玩，看中文拼英文", to: "/word-island" }
    ];

    const closeMobileMenu = () => setMobileOpen(false);
    const handleMobileNavigation = event => {
        if (!mobileOpen) return;

        const link = event.target.closest("a[href]");
        const destination = link?.getAttribute("href") || "";
        const isNonPrimaryClick = typeof event.button === "number" && event.button !== 0;
        if (!destination.startsWith("/") || event.defaultPrevented || isNonPrimaryClick || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;

        event.preventDefault();
        pendingNavigationRef.current = destination;
        closeMobileMenu();
    };
    const handleMobileMenuExited = () => {
        const destination = pendingNavigationRef.current;
        pendingNavigationRef.current = "";
        if (destination) navigate(destination);
    };

    return (
        <>
        <MobileOffcanvasScrollGuard />
        <Navbar
            expand="xl"
            expanded={mobileOpen}
            onToggle={setMobileOpen}
            className={`showcase-navbar ${scrolled ? "is-scrolled" : ""}`}
        >
            <Container className="showcase-navbar-container">
                <Navbar.Brand className="showcase-navbar-brand" as={Link} to="/">
                    <Brand />
                </Navbar.Brand>

                <div className="showcase-navbar-compact-actions">
                    <Link className="showcase-navbar-quick-login" to="/login">
                        <BiLogIn aria-hidden="true" />
                        <span>登入</span>
                    </Link>
                    <Navbar.Toggle
                        className="showcase-navbar-toggle"
                        aria-controls="showcase-navbar-offcanvas"
                        label={mobileOpen ? "關閉導覽選單" : "開啟導覽選單"}
                    >
                        <img src={Menu} alt="" aria-hidden="true" />
                    </Navbar.Toggle>
                </div>

                <Navbar.Offcanvas
                    id="showcase-navbar-offcanvas"
                    className="ae-scroll-guarded-offcanvas"
                    aria-labelledby="showcase-navbar-offcanvas-label"
                    placement="end"
                    onHide={closeMobileMenu}
                    onExited={handleMobileMenuExited}
                >
                    <Offcanvas.Header closeButton>
                        <div className="showcase-mobile-brand" id="showcase-navbar-offcanvas-label">
                            <span className="showcase-mobile-brand-mark">AE</span>
                            <div>
                                <strong>ALAN ENGLISH</strong>
                                <small>LEARNING STARTS HERE</small>
                            </div>
                        </div>
                    </Offcanvas.Header>

                    <Offcanvas.Body onClickCapture={handleMobileNavigation}>
                        <div className="showcase-mobile-intro">
                            <span>LEARNING THAT CONTINUES</span>
                            <strong>讓孩子把每天的小練習，累積成真正的英文能力。</strong>
                            <p>教材、作業、AI 練習與學習紀錄集中在同一個平台。</p>
                        </div>

                        <Nav className="showcase-navbar-links ms-auto">
                            {navItems.map((item, index) => (
                                <Nav.Link
                                    key={item.label}
                                    className="showcase-navbar-link"
                                    {...(item.to ? { as: Link, to: item.to } : { href: item.href, onClick: closeMobileMenu })}
                                >
                                    <span className="showcase-navbar-link-index">{String(index + 1).padStart(2, "0")}</span>
                                    <span className="showcase-navbar-link-copy">
                                        <strong>{item.label}</strong>
                                        <small>{item.hint}</small>
                                    </span>
                                    <BiChevronRight className="showcase-navbar-link-arrow" />
                                </Nav.Link>
                            ))}
                        </Nav>

                        <div className="showcase-navbar-actions">
                            <Link className="showcase-navbar-trial" to="/try" onClick={closeMobileMenu}>
                                免費試一課
                                <BiChevronRight aria-hidden="true" />
                            </Link>
                            <Link className="showcase-navbar-login" to="/login" onClick={closeMobileMenu}>
                                <BiLogIn />
                                登入
                            </Link>
                        </div>
                    </Offcanvas.Body>
                </Navbar.Offcanvas>
            </Container>
        </Navbar>
        </>
    );
}

export default ShowcaseNavbar;
